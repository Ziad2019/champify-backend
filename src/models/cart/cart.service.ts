import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Cart } from './cart.schema';
import { Model } from 'mongoose';
import { StockService } from '../stock/stock.service';
import { InvestorStockService } from 'src/models/investor-stock/investor-stock.service';
import { ItemService } from '../item/item.service';
import { UpdateCartDto } from './dto/update-cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<Cart>,
    private readonly stockService: StockService,
    @Inject(forwardRef(() => InvestorStockService))
    private readonly investorStockService: InvestorStockService,
    private readonly signatureItemService: ItemService,
  ) {}

  async create(createCartDto: CreateCartDto) {
    // Check for existing active cart
    const cart = await this.cartModel.findOne({
      investor: createCartDto.investor,
      status: 'active',
    });

    if (cart) {
      throw new BadRequestException(
        'This investor already has an active cart...',
      );
    }

    // Process signatureItems to extract just the item IDs
    const processedSignatureItems = createCartDto.signatureItems?.map(
      (item) => {
        // If item is a DTO with item field, extract the item ID
        if (typeof item === 'object' && item.item) {
          return item.item;
        }
        // If it's already just an ID, return as is
        return item;
      },
    );

    // Validate all stocks
    await Promise.all(
      createCartDto.stocks.map(async (stock) => {
        if (stock.belongTo) {
          // Validate stock from market place
          const stockOwner = await this.investorStockService.findById(
            stock.belongTo,
          );
          if (stockOwner.ownedQuantity < stock.quantity) {
            throw new BadRequestException('There is no available stocks...');
          }
        } else {
          // Validate stock from athlete it self
          const stockInfo = await this.stockService.findByAthlete(
            stock.athlete,
          );
          if (stockInfo.availableQuantity < stock.quantity) {
            throw new BadRequestException(
              "This athlete doesn't have available stocks...",
            );
          }
        }
      }),
    );

    // Create the cart after all validations pass
    const createdCart = await this.cartModel.create({
      ...createCartDto,
      signatureItems: processedSignatureItems,
    });
    await this.calculateTotalPrice(createdCart);
    return createdCart;
  }

  async findOne(id: string) {
    const cart = await this.cartModel
      .findById(id)
      .populate('stocks.athlete')
      .populate('signatureItems');
    if (!cart) {
      throw new NotFoundException('No cart exsist for this id...');
    }
    await this.calculateTotalPrice(cart);
    return cart;
  }

  async findByInvestor(investor: string) {
    const cart = await this.cartModel
      .findOne({ investor })
      .populate('stocks.athlete')
      .populate('signatureItems');
    if (!cart) {
      throw new NotFoundException('No cart exsist for this investor...');
    }
    await this.calculateTotalPrice(cart);
    return cart;
  }

  async clear(id: string) {
    return await this.cartModel.findByIdAndDelete(id);
  }

  async update(id: string, updateCartDto: UpdateCartDto) {
    const cart = await this.cartModel.findByIdAndUpdate(id, updateCartDto, {
      new: true,
    });
    await this.calculateTotalPrice(cart);
    return cart;
  }

  private async calculateTotalPrice(cart: Cart) {
    let totalPrice = 0;

    // Process stocks with quantities
    const stocks = await Promise.all(
      cart.stocks.map((stock) => {
        // Handle populated athlete field with null checks
        const athleteId =
          typeof stock.athlete === 'object' &&
          stock.athlete &&
          (stock.athlete as any)._id
            ? (stock.athlete as any)._id.toString()
            : stock.athlete?.toString();

        // Only process if we have a valid athleteId
        if (!athleteId) {
          console.warn('Invalid athlete ID found in stock:', stock);
          return null;
        }

        return this.stockService.findByAthlete(athleteId);
      }),
    );

    // Filter out null stocks and calculate total
    stocks.forEach((stock, index) => {
      if (stock && stock.priceUsd) {
        totalPrice += stock.priceUsd * cart.stocks[index].quantity;
      }
    });

    // Process signature items (using populated data)
    cart.signatureItems.forEach((item) => {
      if (item && (item as any).price) {
        totalPrice += (item as any).price;
      }
    });

    cart.totalPrice = totalPrice;
    await cart.save();
  }
}
