import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateInvestorStockDto } from './dto/create-investor-stock.dto';
import { InjectModel, Virtual } from '@nestjs/mongoose';
import { InvestorStock } from './investor-stock.schema';
import { Model } from 'mongoose';
import { UpdateInvestorStocksDto } from './dto/update-investor-stock.dto';
import { CartService } from '../cart/cart.service';
import { StockService } from '../stock/stock.service';
import { AthleteService } from '../athlete/athlete.service';

@Injectable()
export class InvestorStockService {
  constructor(
    @InjectModel(InvestorStock.name)
    private investorStockModel: Model<InvestorStock>,
    @Inject(forwardRef(() => CartService))
    private readonly cartService: CartService,
    private readonly stockService: StockService,
    private readonly athleteService: AthleteService,
  ) {}

  async create(createInvestorStockDto: CreateInvestorStockDto) {
    const cart = await this.cartService.findOne(createInvestorStockDto.cart);
    // check if investor doesn't have an active cart
    if (!cart) {
      throw new NotFoundException('Invalid cart...');
    }

    const investorStocks = await Promise.all(
      cart.stocks.map(async (stock) => {
        let oldStock = null;
        // if investor buy stock from market place
        if (stock.belongTo) {
          // update number of owned stocks
          const sellingStock = await this.investorStockModel.findByIdAndUpdate(
            stock.belongTo,
            {
              $inc: { ownedQuantity: -stock.quantity },
            },
            { new: true },
          );
          const stockSource = await this.investorStockModel.findByIdAndUpdate(
            sellingStock.sellingSource,
            {
              $inc: { ownedQuantity: stock.quantity },
            },
          );
          // if person who buy stock from market place is same person who own that stock
          if (stockSource.investor.toString() == cart.investor.toString())
            oldStock = stockSource;
          // if owned stocks reached to 0 delete them from markte place
          if (sellingStock.ownedQuantity == 0)
            await this.investorStockModel.findByIdAndDelete(sellingStock._id);
        } else {
          await this.stockService.updateOne(
            (stock.athlete._id || stock.athlete).toString(),
            {
              $inc: {
                availableQuantity: -stock.quantity,
                soldQuantity: stock.quantity,
              },
            },
          );
        }

        if (!oldStock)
          return await this.investorStockModel.create({
            investor: cart.investor,
            athlete: stock.athlete._id || stock.athlete,
            ownedQuantity: stock.quantity,
          });
        else return oldStock;
      }),
    );

    await this.cartService.clear(cart._id.toString());
    return investorStocks;
  }
  async findOne(investor: string, athlete: string) {
    return await this.investorStockModel.findOne({ investor, athlete });
  }

  async findById(id: string) {
    const investorStock = await this.investorStockModel
      .findById(id)
      .populate({
        path: 'athlete',
        select: 'name stockInfo generalInfo.photo', // Select only needed fields
        populate: [{ path: 'stockInfo', select: 'priceUsd' }],
      })
      .lean();
    if (!investorStock) {
      throw new NotFoundException('There is no stock exist for this id...');
    }
    return investorStock;
  }

  async findAll(filterObj, sportId: string = null) {
    const finalFilter = { ...filterObj };
    // finalFilter.ownedQuantity = { $gte: 0 }
    if (sportId) {
      // First get athlete IDs with the matching sport
      const athletesWithMatchingSport = await this.athleteService.findAll({
        sport: sportId,
      });
      const athleteIds = athletesWithMatchingSport.data.map(
        (athlete) => athlete._id,
      );
      finalFilter.athlete = { $in: athleteIds };
    }

    const investorStocks = await this.investorStockModel
      .find(finalFilter)
      .populate({
        path: 'athlete',
        select:
          'name sport country rank category stockInfo dateOfBirth generalInfo.photo sportAndAchievements.atpItfRanking', // Select only needed fields
        populate: [
          { path: 'sport', select: 'name logo' },
          { path: 'rank', select: 'name logo color' },
          { path: 'category', select: 'name' },
          { path: 'stockInfo', select: 'priceUsd' },
        ],
      });

    return investorStocks;
  }

  async sellInvestorStocks(
    id: string,
    updateInvestorStocksDto: UpdateInvestorStocksDto,
  ) {
    const investorStocks = await this.investorStockModel.findById(id);

    // if no stock exist
    if (!investorStocks) {
      throw new NotFoundException('No investor stock exist for this id...');
    }

    // Only allow selling from 'buying' type stocks
    if (investorStocks.stockType !== 'buying') {
      throw new BadRequestException(
        'Cannot sell stocks that are not of type "buying"',
      );
    }

    // check if investor sell stocks more than what he has
    if (investorStocks.ownedQuantity < updateInvestorStocksDto.stocksQuantity) {
      throw new BadRequestException(
        `Invalid stocks number. You own ${investorStocks.ownedQuantity} stocks but trying to sell ${updateInvestorStocksDto.stocksQuantity} stocks.`,
      );
    }

    // validate that the quantity is positive
    if (updateInvestorStocksDto.stocksQuantity <= 0) {
      throw new BadRequestException(
        'Stock quantity to sell must be greater than 0',
      );
    }

    // Update the owned quantity
    await this.investorStockModel.findByIdAndUpdate(id, {
      $inc: { ownedQuantity: -updateInvestorStocksDto.stocksQuantity },
    });

    // create new stock for investor from type 'selling' to put it in the market place
    return await this.investorStockModel.create({
      investor: investorStocks.investor,
      athlete: investorStocks.athlete,
      ownedQuantity: updateInvestorStocksDto.stocksQuantity,
      stockType: 'selling',
      sellingSource: investorStocks._id,
    });
  }

  async removeSellingStock(id: string) {
    const investorStock = await this.investorStockModel.findByIdAndDelete(id);
    if (!investorStock) {
      throw new NotFoundException('There is no investor stock for this id...');
    }
    await this.investorStockModel.findByIdAndUpdate(
      investorStock.sellingSource,
      {
        $inc: { ownedQuantity: investorStock.ownedQuantity },
      },
    );
  }
}
