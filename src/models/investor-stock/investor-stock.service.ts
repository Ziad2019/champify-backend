import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateInvestorStockDto } from './dto/create-investor-stock.dto';
import { InjectModel } from '@nestjs/mongoose';
import { InvestorStock } from './investor-stock.schema';
import { Model } from 'mongoose';
import { UpdateInvestorStocksDto } from './dto/update-investor-stock.dto';
import { CartService } from '../cart/cart.service';
import { StockService } from '../stock/stock.service';
import { AthleteService } from '../athlete/athlete.service';
import { SignatureItemsService } from '../signature-items/signature-items.service';
import { RefType, StockReference } from './interfaces/investor-stock.interface';

@Injectable()
export class InvestorStockService {
  constructor(
    @InjectModel(InvestorStock.name)
    private investorStockModel: Model<InvestorStock>,
    @Inject(forwardRef(() => CartService))
    private readonly cartService: CartService,
    private readonly stockService: StockService,
    private readonly athleteService: AthleteService,
    private readonly signatureItemsService: SignatureItemsService,
  ) {}

  async create(createInvestorStockDto: CreateInvestorStockDto) {
    const cart = await this.cartService.findOne(createInvestorStockDto.cart);
    if (!cart) throw new NotFoundException('Cart not found.');

    const athletes = cart.stocks?.athletes ?? [];
    const items = cart.stocks?.items ?? [];

    if (athletes.length === 0 && items.length === 0) {
      throw new BadRequestException('Cart is empty. No stocks to purchase.');
    }

    const allStocks: StockReference[] = [...athletes, ...items];

    const investorStocks = await Promise.all(
      allStocks.map((stock) => this.processStock(stock, cart)),
    );

    await this.cartService.clear(cart._id.toString());

    return investorStocks.filter(Boolean);
  }

  async findOne(investor: string, refId: string) {
    return this.investorStockModel.findOne({
      investor,
      $or: [{ athlete: refId }, { item: refId }],
    });
  }

  async findById(id: string) {
    const investorStock = await this.investorStockModel.findById(id).lean();
    if (!investorStock) {
      throw new NotFoundException('There is no stock exist for this id...');
    }

    const quantity = investorStock.ownedQuantity;

    switch (investorStock.refType) {
      case 'Athlete': {
        if (!investorStock.athlete) {
          throw new BadRequestException(
            'Expected athlete reference is missing.',
          );
        }

        // Get the athlete with populated stockInfo (which should contain priceUsd)
        const athlete = await this.athleteService.findById(
          investorStock.athlete.toString(),
          {
            populate: [
              { path: 'sport', select: 'name logo' },
              { path: 'stockInfo', select: 'priceUsd' },
              { path: 'rank', select: 'name logo color' },
            ],
            select:
              'name_en name_ar sport stockInfo rank sportAndAchievements generalInfo.photo generalInfo.bio',
          },
        );
        const priceUsd = (athlete?.stockInfo as any)?.priceUsd ?? 0;
        const totalUsd = priceUsd * quantity;

        return {
          ...investorStock,
          athlete,
          priceUsd,
          totalUsd,
        };
      }

      case 'SignatureItems': {
        if (!investorStock.item) {
          throw new BadRequestException('Expected item reference is missing.');
        }

        // Fetch item with price and photo
        const item = await this.signatureItemsService.findById(
          investorStock.item.toString(),
          {
            select: 'name price availableQuantity bio photo',
          },
        );

        // Apply base URL transformation to item photo
        if (item?.photo && !item.photo.startsWith('http')) {
          const baseUrl = process.env.BASE_URL || '';
          item.photo = `${baseUrl}${item.photo}`;
        }

        // Ensure image field is available (alias for photo)
        const itemWithImage = {
          ...item,
          photo: item.photo || null, // Add image field as alias for photo
        };

        const priceUsd = item?.price ?? 0;
        const totalUsd = priceUsd * quantity;

        return {
          ...investorStock,
          item: itemWithImage,
          priceUsd,
          totalUsd,
          image: item.photo || null, // Also return image at top level for easy access
        };
      }

      default:
        throw new BadRequestException('Invalid refType detected.');
    }
  }

  async findAll(filterObj: any, sportId: string = null, refType?: RefType) {
    const finalFilter: any = { ...filterObj };

    if (refType) {
      finalFilter.refType = refType;
    }

    if (sportId) {
      const athletes = await this.athleteService.findAll({ sport: sportId });
      const athleteIds = athletes.data.map((a) => a._id);
      finalFilter.athlete = { $in: athleteIds };
    }

    return this.investorStockModel
      .find(finalFilter)
      .lean()
      .populate([
        {
          path: 'athlete',
          select:
            'name_en name_ar sport stockInfo rank sportAndAchievements generalInfo.photo generalInfo.bio',
          populate: [
            { path: 'sport', select: 'name logo' },
            { path: 'stockInfo', select: 'priceUsd' },
            { path: 'rank' },
          ],
        },
        {
          path: 'item',
          select: 'name price availableQuantity bio photo',
        },
      ]);
  }

  async findAllGroupedByAthlete(
    filterObj: any,
    sportId: string = null,
    refType?: RefType,
  ) {
    const finalFilter: any = { ...filterObj };

    if (refType) {
      finalFilter.refType = refType;
    }

    if (sportId) {
      const athletes = await this.athleteService.findAll({ sport: sportId });
      const athleteIds = athletes.data.map((a) => a._id);
      finalFilter.athlete = { $in: athleteIds };
    }

    return this.investorStockModel.aggregate([
      { $match: finalFilter },

      // GROUP BY ATHLETE
      {
        $group: {
          _id: '$athlete',
          totalStocks: { $sum: '$quantity' }, // or $sum:1 if you only want count
        },
      },

      // POPULATE ATHLETE
      {
        $lookup: {
          from: 'athletes',
          localField: '_id',
          foreignField: '_id',
          as: 'athlete',
        },
      },
      { $unwind: '$athlete' },

      // NESTED POPULATE
      {
        $lookup: {
          from: 'sports',
          localField: 'athlete.sport',
          foreignField: '_id',
          as: 'athlete.sport',
        },
      },
      { $unwind: '$athlete.sport' },

      {
        $lookup: {
          from: 'stockinfos',
          localField: 'athlete.stockInfo',
          foreignField: '_id',
          as: 'athlete.stockInfo',
        },
      },
      { $unwind: '$athlete.stockInfo' },

      {
        $lookup: {
          from: 'ranks',
          localField: 'athlete.rank',
          foreignField: '_id',
          as: 'athlete.rank',
        },
      },
      { $unwind: '$athlete.rank' },

      // FINAL SHAPE
      {
        $project: {
          _id: 0,
          athlete: {
            _id: 1,
            name_en: 1,
            name_ar: 1,
            sport: 1,
            stockInfo: 1,
            rank: 1,
            'generalInfo.photo': 1,
            'generalInfo.bio': 1,
            sportAndAchievements: 1,
          },
          totalStocks: 1,
        },
      },
    ]);
  }

  async sellInvestorStocks(
    id: string,
    updateInvestorStocksDto: UpdateInvestorStocksDto,
  ) {
    const investorStock = await this.investorStockModel.findById(id);
    if (!investorStock) {
      throw new NotFoundException('No investor stock exist for this id...');
    }

    if (investorStock.ownedQuantity < updateInvestorStocksDto.stocksQuantity) {
      throw new BadRequestException('Invalid stocks number...');
    }

    await this.investorStockModel.findByIdAndUpdate(id, {
      $inc: { ownedQuantity: -updateInvestorStocksDto.stocksQuantity },
    });

    return this.investorStockModel.create({
      investor: investorStock.investor,
      athlete: investorStock.athlete,
      item: investorStock.item,
      ownedQuantity: updateInvestorStocksDto.stocksQuantity,
      stockType: 'selling',
      sellingSource: investorStock._id,
      refType: investorStock.refType,
    });
  }

  async removeSellingStock(id: string) {
    const investorStock = await this.investorStockModel.findByIdAndDelete(id);
    if (!investorStock) {
      throw new NotFoundException('There is no investor stock for this id...');
    }

    await this.investorStockModel.findByIdAndUpdate(
      investorStock.sellingSource,
      { $inc: { ownedQuantity: investorStock.ownedQuantity } },
    );
  }
  private async processStock(stock: StockReference, cart: any): Promise<any> {
    let oldStock = null;

    if (stock.belongTo) {
      const sellingStock = await this.investorStockModel.findByIdAndUpdate(
        stock.belongTo,
        { $inc: { ownedQuantity: -stock.quantity } },
        { new: true },
      );

      if (!sellingStock) return null;

      const stockSource = await this.investorStockModel.findByIdAndUpdate(
        sellingStock.sellingSource,
        { $inc: { ownedQuantity: stock.quantity } },
      );

      const isSameInvestor =
        stockSource?.investor?.toString() === cart.investor.toString();
      if (isSameInvestor) oldStock = stockSource;

      if (sellingStock.ownedQuantity === 0) {
        await this.investorStockModel.findByIdAndDelete(sellingStock._id);
      }
    } else {
      await this.updateAvailableStockQuantity(stock);
    }

    if (!oldStock) {
      return await this.investorStockModel.create({
        investor: cart.investor,
        athlete: stock.refType === 'Athlete' ? stock.refId : null,
        item: stock.refType === 'SignatureItems' ? stock.refId : null,
        ownedQuantity: stock.quantity,
        refType: stock.refType,
      });
    }

    return oldStock;
  }
  private async updateAvailableStockQuantity(
    stock: StockReference,
  ): Promise<void> {
    const updateDto = {
      $inc: {
        availableQuantity: -stock.quantity,
        soldQuantity: stock.quantity,
      },
    };

    if (stock.refType === 'Athlete') {
      await this.stockService.updateOne(stock.refId.toString(), updateDto);
    } else if (stock.refType === 'SignatureItems') {
      await this.signatureItemsService.updateOne(
        stock.refId.toString(),
        updateDto,
      );
    }
  }

  async getStockHistory(investorId: string, refId: string, refType: RefType) {
    const filter: any = {
      investor: investorId,
      refType,
    };

    if (refType === 'Athlete') {
      filter.athlete = refId;
    } else {
      filter.item = refId;
    }

    const history = await this.investorStockModel
      .find(filter)
      .sort({ transactionDate: -1 })
      .lean();

    const priceMap: Record<string, number> = {};
    let refData: any = null;

    if (refType === 'Athlete') {
      const athlete = await this.athleteService.findById(refId, {
        select: 'stockInfo sport name_en name_ar generalInfo.photo',
        populate: [
          { path: 'stockInfo', select: 'priceUsd' },
          { path: 'sport', select: 'name_en name_ar logo' },
          {
            path: 'rank country',
            select: 'name name_en name_ar logo flag',
          },
        ],
      });

      // Apply base URL transformation to populated sport logo
      if (
        (athlete.sport as any)?.logo &&
        !(athlete.sport as any).logo.startsWith('http')
      ) {
        const baseUrl = process.env.BASE_URL || '';
        (athlete.sport as any).logo = `${baseUrl}${
          (athlete.sport as any).logo
        }`;
      }
      priceMap[refId] = (athlete?.stockInfo as any)?.priceUsd ?? 0;
      refData = athlete;
    } else {
      const item = await this.signatureItemsService.findById(refId, {
        select: 'price name photo',
      });
      // Apply base URL transformation to item photo
      if (item?.photo && !item.photo.startsWith('http')) {
        const baseUrl = process.env.BASE_URL || '';
        item.photo = `${baseUrl}${item.photo}`;
      }
      priceMap[refId] = item?.price ?? 0;
      refData = item;
    }

    return {
      refData,
      history: history.map((h) => ({
        quantity: h.ownedQuantity,
        price: priceMap[refId],
        transactionDate: h.transactionDate,
        stockType: h.stockType,
      })),
    };
  }
}
