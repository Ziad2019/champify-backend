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
import { ItemService } from '../item/item.service';

@Injectable()
export class InvestorStockService {
  constructor(
    @InjectModel(InvestorStock.name)
    private investorStockModel: Model<InvestorStock>,
    @Inject(forwardRef(() => CartService))
    private readonly cartService: CartService,
    private readonly stockService: StockService,
    private readonly athleteService: AthleteService,
    private readonly itemService: ItemService,
  ) { }

  async create(createInvestorStockDto: CreateInvestorStockDto) {
    const cart = await this.cartService.findOne(createInvestorStockDto.cart);
    if (!cart) throw new NotFoundException('Invalid cart...');

    const stocks = [...cart.stocks.Athlete, ...cart.stocks.Item];

    const investorStocks = await Promise.all(
      stocks.map(async (stock) => {
        let oldStock = null;

        if (stock.belongTo) {
          const sellingStock = await this.investorStockModel.findByIdAndUpdate(
            stock.belongTo,
            { $inc: { ownedQuantity: -stock.quantity } },
            { new: true },
          );

          const stockSource = await this.investorStockModel.findByIdAndUpdate(
            sellingStock.sellingSource,
            { $inc: { ownedQuantity: stock.quantity } },
          );

          if (stockSource?.investor.toString() === cart.investor.toString()) {
            oldStock = stockSource;
          }

          if (sellingStock.ownedQuantity === 0) {
            await this.investorStockModel.findByIdAndDelete(sellingStock._id);
          }
        } else {
          const updateDto = {
            $inc: {
              availableQuantity: -stock.quantity,
              soldQuantity: stock.quantity,
            },
          };

          if (stock.refType === 'Athlete') {
            await this.stockService.updateOne(stock.refId.toString(), updateDto);
          } else {
            await this.itemService.updateOne(stock.refId.toString(), updateDto);
          }
        }

        if (!oldStock) {
          return await this.investorStockModel.create({
            investor: cart.investor,
            athlete: stock.refType === 'Athlete' ? stock.refId : null,
            item: stock.refType === 'Item' ? stock.refId : null,
            ownedQuantity: stock.quantity,
            refType: stock.refType,
          });
        }

        return oldStock;
      }),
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
    const investorStock = await this.investorStockModel.findById(id);
    if (!investorStock) {
      throw new NotFoundException('There is no stock exist for this id...');
    }

    return this.investorStockModel.findById(id).populate([
      {
        path: 'athlete',
        select: 'name stockInfo generalInfo.photo',
        populate: [{ path: 'stockInfo', select: 'priceUsd' }],
      },
      {
        path: 'item',
        select: 'name price photo',
      },
    ]);
  }


  async findAll(filterObj, sportId: string = null) {
    const finalFilter = { ...filterObj };

    if (sportId) {
      const athletes = await this.athleteService.findAll({ sport: sportId });
      const athleteIds = athletes.data.map((a) => a._id);
      finalFilter.athlete = { $in: athleteIds };
    }

    const stocks = await this.investorStockModel.find(finalFilter).populate([
      {
        path: 'athlete',
        select:
          'name sport country rank category stockInfo dateOfBirth generalInfo.photo sportAndAchievements.atpItfRanking',
        populate: [
          { path: 'sport', select: 'name logo' },
          { path: 'rank', select: 'name logo color' },
          { path: 'category', select: 'name' },
          { path: 'stockInfo', select: 'priceUsd' },
        ],
      },
      {
        path: 'item',
        select: 'name price availableQuantity imageUrl',
      },
    ]);

    // Group stocks by refType
    const grouped = {
      Athlete: [],
      Item: [],
    };

    for (const stock of stocks) {
      if (stock.refType === 'Athlete') {
        grouped.Athlete.push(stock);
      } else if (stock.refType === 'Item') {
        grouped.Item.push(stock);
      }
    }

    return grouped;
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
}