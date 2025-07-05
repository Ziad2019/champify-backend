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
import { Model, Types } from 'mongoose';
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
    });

    if (cart) {
      throw new BadRequestException(
        'This investor already has an active cart...',
      );
    }

    // Validate all stocks
    if (createCartDto.stocks)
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
            // Validate stocks from athlete him self
            const stockInfo = await this.stockService.findByAthlete(
              stock.athlete,
            );
            if (!stockInfo) {
              throw new NotFoundException(
                'No stocks exist for this athlete...',
              );
            }
            if (stockInfo && stockInfo.availableQuantity < stock.quantity) {
              throw new BadRequestException(
                "This athlete doesn't have available stocks...",
              );
            }
          }
        }),
      );

    // Validate all signature items
    if (createCartDto.signatureItems)
      await Promise.all(
        createCartDto.signatureItems.map(async (sigItem) => {
          const signatureItem = await this.signatureItemService.findById(
            sigItem.item,
          );
          if (!signatureItem) {
            throw new NotFoundException('No item exist for this id...');
          }
          if (signatureItem.availableQuantity < sigItem.quantity) {
            throw new BadRequestException(
              "This item doesn't have available quantity...",
            );
          }
        }),
      );

    // Create the cart after all validations pass
    const createdCart = await this.cartModel.create(createCartDto);
    await this.calculateTotalPrice(createdCart);
    return createdCart;
  }

  async findOne(id: string): Promise<Cart> {
    const cart = await this.cartModel.findById(id);
    if (!cart) {
      throw new NotFoundException('No cart exsist for this id...');
    }
    //await this.calculateTotalPrice(cart);
    return cart;
  }

  async findByInvestor(investor: string) {
    const cart = await this.cartModel.findOne({ investor });
    if (!cart) {
      throw new NotFoundException('No cart exsist for this investor...');
    }
    await this.calculateTotalPrice(cart);
    return cart;
  }

  async clear(id: string) {
    return await this.cartModel.findByIdAndDelete(id);
  }

  private async calculateTotalPrice(cart: Cart) {
    let totalPrice = 0;

    // Process stocks with quantities
    const stocks = await Promise.all(
      cart.stocks.map((stock) =>
        this.stockService.findByAthlete(stock.athlete.toString()),
      ),
    );
    stocks.forEach((stock, index) => {
      totalPrice += stock.priceUsd * cart.stocks[index].quantity;
    });

    // Process signature items with quantities
    const sigItems = await Promise.all(
      cart.signatureItems.map((sigItem) =>
        this.signatureItemService.findById(sigItem.item.toString()),
      ),
    );
    sigItems.forEach((item, index) => {
      totalPrice += item.price * cart.signatureItems[index].quantity;
    });
    cart.totalPrice = totalPrice;
    await cart.save();
  }

  async update(id: string, updateCartDto: UpdateCartDto) {
    const cart = await this.cartModel.findById(id);
    if (!cart) {
      throw new NotFoundException(`No cart exists for this id: ${id}`);
    }

    if (updateCartDto.stocks && updateCartDto.stocks.length > 0) {
      await Promise.all(
        updateCartDto.stocks.map(async (stock) => {
          if (stock.belongTo) {
            const stockOwner = await this.investorStockService.findById(
              stock.belongTo,
            );
            if (stockOwner.ownedQuantity < stock.quantity) {
              throw new BadRequestException('There is no available stocks!');
            }
          } else {
            const stockInfo = await this.stockService.findByAthlete(
              stock.athlete,
            );
            if (!stockInfo) {
              throw new NotFoundException(
                `No stocks exist for this athlete: ${stock.athlete}`,
              );
            }
            if (stockInfo.availableQuantity < stock.quantity) {
              throw new BadRequestException(
                `This athlete doesn't have available stocks: ${stock.athlete}`,
              );
            }
          }
        }),
      );

      cart.stocks = updateCartDto.stocks.map((stock) => ({
        athlete: new Types.ObjectId(stock.athlete),
        quantity: stock.quantity,
        belongTo: stock.belongTo ? new Types.ObjectId(stock.belongTo) : null,
      }));
    }

    if (
      updateCartDto.signatureItems &&
      updateCartDto.signatureItems.length > 0
    ) {
      await Promise.all(
        updateCartDto.signatureItems.map(async (sigItem) => {
          const item = await this.signatureItemService.findById(sigItem.item);
          if (!item) {
            throw new NotFoundException(
              `No item exists for this id: ${sigItem.item}`,
            );
          }
          if (item.availableQuantity < sigItem.quantity) {
            throw new BadRequestException(
              `This item doesn't have available quantity: ${sigItem.item}`,
            );
          }
        }),
      );

      cart.signatureItems = updateCartDto.signatureItems.map((sigItem) => ({
        item: new Types.ObjectId(sigItem.item),
        quantity: sigItem.quantity,
      }));
    }

    await this.calculateTotalPrice(cart);

    return cart;
  }
}
