// cart.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cart } from './cart.schema';
import { Model, Types } from 'mongoose';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { StockService } from '../stock/stock.service';
import { SignatureItemsService } from '../signature-items/signature-items.service';
import { InvestorStockService } from '../investor-stock/investor-stock.service';
import { AthleteService } from '../athlete/athlete.service';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<Cart>,
    private readonly stockService: StockService,
    private readonly signatureItemsService: SignatureItemsService,
    private readonly investorStockService: InvestorStockService,
    private readonly athleteService: AthleteService,
  ) {}

  async create(dto: CreateCartDto) {
    if (!dto.stocks?.length) throw new BadRequestException('No items provided');

    if (dto.stocks.length > 1)
      throw new BadRequestException('Only one item can be added per request');

    let cart = await this.cartModel.findOne({ investor: dto.investor });
    const stock = dto.stocks[0];

    await this.validateEntry(stock);

    if (!cart) {
      cart = await this.cartModel.create({
        investor: dto.investor,
        stocks: [stock],
      });
    } else {
      const existingIndex = cart.stocks.findIndex(
        (s) =>
          s.refType === stock.refType &&
          s.refId.toString() === stock.refId.toString(),
      );

      if (existingIndex > -1) {
        cart.stocks[existingIndex].quantity += stock.quantity;
      } else {
        cart.stocks.push({
          ...stock,
          refId: new Types.ObjectId(stock.refId),
          belongTo: stock.belongTo
            ? new Types.ObjectId(stock.belongTo)
            : undefined,
        });
      }

      await cart.save();
    }

    await this.calculateTotalPrice(cart);
    return cart;
  }

  async update(id: string, dto: UpdateCartDto) {
    const cart = await this.cartModel.findById(id);
    if (!cart) throw new NotFoundException('Cart not found');

    for (const stock of dto.stocks ?? []) {
      await this.validateEntry(stock);

      const index = cart.stocks.findIndex(
        (s) =>
          s.refType === stock.refType &&
          s.refId.toString() === stock.refId.toString(),
      );

      if (stock.quantity <= 0) {
        if (index !== -1) cart.stocks.splice(index, 1);
      } else if (index !== -1) {
        cart.stocks[index].quantity = stock.quantity;
      } else {
        cart.stocks.push({
          ...stock,
          refId: new Types.ObjectId(stock.refId),
          belongTo: stock.belongTo
            ? new Types.ObjectId(stock.belongTo)
            : undefined,
        });
      }
    }

    await this.calculateTotalPrice(cart);
    return cart.save();
  }

  async findOne(id: string) {
    const cart = await this.cartModel.findById(id).lean();
    if (!cart) throw new NotFoundException('Cart not found');

    const grouped: { athletes: any[]; items: any[] } = {
      athletes: [],
      items: [],
    };

    for (const stock of cart.stocks) {
      let refData: any;
      let priceUsd = 0;

      if (stock.refType === 'Athlete') {
        const athlete = await this.athleteService.findById(
          stock.refId.toString(),
        );
        refData = athlete;
        const s = await this.stockService.findByAthlete(stock.refId.toString());
        priceUsd = s?.priceUsd ?? 0;
        grouped.athletes.push({
          ...stock,
          priceUsd,
          totalUsd: priceUsd * stock.quantity,
          refData,
        });
      } else if (stock.refType === 'SignatureItems') {
        const item = await this.signatureItemsService.findById(
          stock.refId.toString(),
        );
        refData = item;
        priceUsd = item?.price ?? 0;
        grouped.items.push({
          ...stock,
          priceUsd,
          totalUsd: priceUsd * stock.quantity,
          refData,
        });
      }
    }

    return {
      _id: cart._id,
      investor: cart.investor,
      totalPrice: cart.totalPrice,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
      stocks: grouped,
    };
  }

  async findByInvestor(investor: string) {
    const cart = await this.cartModel.findOne({ investor });
    if (!cart) throw new NotFoundException('No cart found for investor');
    await this.calculateTotalPrice(cart);
    return cart;
  }

  async removeItem(
    cartId: string,
    refType: 'Athlete' | 'SignatureItems',
    refId: string,
  ) {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) throw new NotFoundException('Cart not found');
    cart.stocks = cart.stocks.filter(
      (s) => !(s.refType === refType && s.refId.toString() === refId),
    );
    await this.calculateTotalPrice(cart);
    return cart.save();
  }

  async clear(cartId: string) {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) throw new NotFoundException('Cart not found');
    cart.stocks = [];
    cart.totalPrice = 0;
    return cart.save();
  }

  async delete(cartId: string) {
    return await this.cartModel.findByIdAndDelete(cartId);
  }

  private async calculateTotalPrice(cart: Cart) {
    let total = 0;
    for (const stock of cart.stocks) {
      if (stock.refType === 'Athlete') {
        const s = await this.stockService.findByAthlete(stock.refId.toString());
        total += s.priceUsd * stock.quantity;
      } else if (stock.refType === 'SignatureItems') {
        const i = await this.signatureItemsService.findById(
          stock.refId.toString(),
        );
        total += i.price * stock.quantity;
      }
    }
    cart.totalPrice = total;
    await cart.save();
  }

  private async validateEntry(stock: {
    refType: 'Athlete' | 'SignatureItems';
    refId: string;
    quantity: number;
    belongTo?: string;
  }) {
    if (stock.refType === 'Athlete') {
      if (stock.belongTo) {
        const owned = await this.investorStockService.findById(stock.belongTo);
        if (!owned || owned.ownedQuantity < stock.quantity)
          throw new BadRequestException('Not enough marketplace stock');
      } else {
        const athleteStock = await this.stockService.findByAthlete(stock.refId);
        if (!athleteStock || athleteStock.availableQuantity < stock.quantity)
          throw new BadRequestException('Not enough available athlete stock');
      }
    } else if (stock.refType === 'SignatureItems') {
      const item = await this.signatureItemsService.findById(stock.refId);
      if (!item || item.availableQuantity < stock.quantity)
        throw new BadRequestException(
          'Item not available in requested quantity',
        );
    } else {
      throw new BadRequestException('Invalid refType');
    }
  }
}
