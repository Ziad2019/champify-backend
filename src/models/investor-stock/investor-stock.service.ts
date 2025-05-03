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
import { AthleteCardService } from '../athlete-card/athlete-card.service';
import { AthleteService } from '../athlete/athlete.service';

@Injectable()
export class InvestorStockService {
  constructor(
    @InjectModel(InvestorStock.name)
    private investorStockModel: Model<InvestorStock>,
    @Inject(forwardRef(() => CartService))
    private readonly cartService: CartService,
    private readonly athleteCardService: AthleteCardService,
    private readonly athleteService: AthleteService,
  ) {}

  async create(createInvestorStockDto: CreateInvestorStockDto) {
    const cart = await this.cartService.findOne(createInvestorStockDto.cart);

    // check if investor doesn't have an active cart
    if (cart.status != 'active') {
      throw new NotFoundException('Invalid cart...');
    }

    // check if investor did buy stocks for this athlete before
    const athleteStocksExist = await this.investorStockModel.findOneAndUpdate(
      { athlete: cart.athlete, investor: cart.investor },
      { $inc: { cardsQuantity: cart.cardsQuantity } },
      { new: true },
    );

    let investorStocks = null;
    if (!athleteStocksExist)
      investorStocks = await this.investorStockModel.create({
        investor: cart.investor,
        athlete: cart.athlete,
        cardsQuantity: cart.cardsQuantity,
      });

    // update athlete availabe cards
    if (cart.stockBelongTo) {
      await this.investorStockModel.findByIdAndUpdate(cart.stockBelongTo, {
        $inc: { cardsQuantity: -cart.cardsQuantity },
      });
    } else {
      await this.athleteCardService.updateOne(cart.athlete.toString(), {
        $inc: {
          availableQuantity: -cart.cardsQuantity,
          soldQuantity: cart.cardsQuantity,
        },
      });
    }

    await this.cartService.update(createInvestorStockDto.cart, {
      status: 'inactive',
    });
    return investorStocks ? investorStocks : athleteStocksExist;
  }

  async findOne(investor: string, athlete: string) {
    return await this.investorStockModel.findOne({ investor, athlete });
  }

  async findById(id: string) {
    return await this.investorStockModel
      .findById(id)
      .populate({
        path: 'athlete',
        select: 'name cardInfo generalInfo.photo', // Select only needed fields
        populate: [{ path: 'cardInfo', select: 'priceUsd' }],
      })
      .lean();
  }

  async findAll(filterObj, sportId: string = null) {
    const finalFilter = { ...filterObj };

    if (sportId) {
      // First get athlete IDs with the matching sport
      const athletesWithMatchingSport = await this.athleteService.findAll({
        sport: sportId,
      });
      const athleteIds = athletesWithMatchingSport.map(
        (athlete) => athlete._id,
      );
      finalFilter.athlete = { $in: athleteIds };
    }

    const investorStocks = await this.investorStockModel
      .find(finalFilter)
      .populate({
        path: 'athlete',
        select:
          'name sport country rank category cardInfo generalInfo.photo sportAndAchievements.atpItfRanking', // Select only needed fields
        populate: [
          { path: 'sport', select: 'name logo' },
          { path: 'rank', select: 'name logo color' },
          { path: 'category', select: 'name' },
          { path: 'cardInfo', select: 'priceUsd' },
        ],
      })
      .lean();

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

    // check if investor sell cards more than what he has
    if (investorStocks.cardsQuantity < updateInvestorStocksDto.cardsQuantity) {
      throw new BadRequestException('Invalid cards number...');
    } else {
      await this.investorStockModel.findByIdAndUpdate(id, {
        $inc: { cardsQuantity: -updateInvestorStocksDto.cardsQuantity },
      });
    }

    // create new stock for investor from type 'selling' to put it in the market place
    return await this.investorStockModel.create({
      investor: investorStocks.investor,
      athlete: investorStocks.athlete,
      cardsQuantity: updateInvestorStocksDto.cardsQuantity,
      stockType: 'selling',
    });
  }

  async removeSellingStock(id: string) {
    const investorStock = await this.investorStockModel.findByIdAndDelete(id);
    if (!investorStock) {
      throw new NotFoundException('There is no investor stock for this id...');
    }
    await this.investorStockModel.findOneAndUpdate(
      { investor: investorStock.investor, stockType: 'buying' },
      {
        $inc: { cardsQuantity: investorStock.cardsQuantity },
      },
    );
  }
}
