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
import {
  SignatureItemDto,
  StockDto,
  UpdateCartDto,
} from './dto/update-cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<Cart>,
    private readonly stockService: StockService,
    @Inject(forwardRef(() => InvestorStockService))
    private readonly investorStockService: InvestorStockService,
    private readonly signatureItemService: ItemService,
  ) { }

  async create(createCartDto: CreateCartDto) {
    const stocksLength = createCartDto.stocks?.length ?? 0;
    const signatureItemsLength = createCartDto.signatureItems?.length ?? 0;
    if (stocksLength > 1 || signatureItemsLength > 1) {
      throw new BadRequestException(
        'You can only add one item or one athlete stock per action',
      );
    }
    // Check for existing active cart
    let cart = await this.cartModel.findOne({
      investor: createCartDto.investor,
    });

    if (cart) {
      if (createCartDto.signatureItems) {
        const itemIndex = cart.signatureItems.findIndex(
          (sigItem) =>
            sigItem.item.toString() ===
            createCartDto.signatureItems[0].item.toString(),
        );

        if (itemIndex > -1) {
          cart.signatureItems[itemIndex].item = new Types.ObjectId(
            cart.signatureItems[itemIndex].item,
          );
          cart.signatureItems[itemIndex].quantity +=
            createCartDto.signatureItems[0].quantity;
        } else {
          cart.signatureItems.push({
            item: new Types.ObjectId(createCartDto.signatureItems[0].item),
            quantity: createCartDto.signatureItems[0].quantity,
          });
        }
      }

      if (createCartDto.stocks) {
        const athleteIndex = cart.stocks.findIndex(
          (stock) =>
            stock.athlete.toString() ===
            createCartDto.stocks[0].athlete.toString(),
        );

        if (athleteIndex > -1) {
          cart.stocks[athleteIndex].quantity +=
            createCartDto.stocks[0].quantity;
        } else {
          cart.stocks.push({
            athlete: new Types.ObjectId(createCartDto.stocks[0].athlete),
            quantity: createCartDto.stocks[0].quantity,
            belongTo: new Types.ObjectId(
              createCartDto.stocks[0].belongTo
                ? createCartDto.stocks[0].belongTo
                : null,
            ),
          });
        }
      }

      await cart.save();
    } else {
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
                throw new BadRequestException(
                  'There is no available stocks...',
                );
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
      cart = await this.cartModel.create(createCartDto);
    }
    await this.calculateTotalPrice(cart);
    return cart;
  }

  async findOne(id: string): Promise<Cart> {
    const cart = await this.cartModel.findById(id).populate([
      { path: 'investor' },
      {
        path: 'stocks.athlete',
        populate: { path: 'rank' },
      },
      { path: 'stocks.belongTo' },
      { path: 'signatureItems.item' },
    ]);

    if (!cart) throw new NotFoundException('No cart exists for this id...');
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

    if (updateCartDto.stocks) {
      await this.validateStocks(updateCartDto.stocks, cart.stocks);
      const stocksWithObjectId = updateCartDto.stocks.map((stock) => ({
        ...stock,
        _id: stock._id ? new Types.ObjectId(stock._id) : undefined,
        athlete: new Types.ObjectId(stock.athlete),
        belongTo: stock.belongTo ? new Types.ObjectId(stock.belongTo) : null,
      }));

      cart.stocks = this.mergeItems(cart.stocks, stocksWithObjectId, 'athlete');
    }

    if (updateCartDto.signatureItems) {
      await this.validateSignatureItems(
        updateCartDto.signatureItems,
        cart.signatureItems,
      );
      const signatureItemsWithObjectId = updateCartDto.signatureItems.map((item) => ({
        ...item,
        _id: item._id ? new Types.ObjectId(item._id) : undefined,
        item: new Types.ObjectId(item.item),
      }));

      cart.signatureItems = this.mergeItems(
        cart.signatureItems,
        signatureItemsWithObjectId,
        'item',
      );
    }
    return await cart.save();
  }
  private async validateStocks(
    stocks: StockDto[],
    cartStocks: { _id?: Types.ObjectId; athlete: Types.ObjectId }[] = [],
  ) {
    await Promise.all(
      await Promise.all(
        stocks.map(async (stock) => {
          if (stock.quantity === 0) return;

          const stockId = stock._id?.toString();
          const athleteId = stock.athlete.toString();

          if (stockId) {
            const existing = cartStocks.find(
              (cs) => cs._id?.toString() === stockId,
            );
            if (!existing) {
              throw new BadRequestException(
                `Stock _id ${stockId} not found in cart`,
              );
            }
            if (existing.athlete.toString() !== athleteId) {
              throw new BadRequestException(
                `Mismatched athlete: existing _id ${stockId} does not match athlete ${athleteId}`,
              );
            }
          } else {
            // Prevent adding same athlete again without an _id
            const duplicate = cartStocks.find(
              (cs) => cs.athlete.toString() === athleteId,
            );
            if (duplicate) {
              throw new BadRequestException(
                `Athlete ${athleteId} already exists in cart with a different _id`,
              );
            }
          }

          if (stock.belongTo) {
            const stockOwner = await this.investorStockService.findById(
              stock.belongTo,
            );
            if (!stockOwner || stockOwner.ownedQuantity < stock.quantity) {
              throw new BadRequestException(
                `No available stocks for investor: ${stock.belongTo}`,
              );
            }
          } else {
            const stockInfo = await this.stockService.findByAthlete(
              stock.athlete,
            );
            if (!stockInfo || stockInfo.availableQuantity < stock.quantity) {
              throw new BadRequestException(
                `Not enough available stocks for athlete: ${stock.athlete}`,
              );
            }
          }
        }),
      ),
    );
  }
  private async validateSignatureItems(
    items: SignatureItemDto[],
    cartSignatureItems: { _id?: Types.ObjectId; item: Types.ObjectId }[] = [],
  ) {
    await Promise.all(
      items.map(async (item) => {
        if (item.quantity === 0) return;

        const itemId = item.item.toString();
        const entryId = item._id?.toString();

        if (entryId) {
          const existing = cartSignatureItems.find(
            (cs) => cs._id?.toString() === entryId,
          );
          if (!existing) {
            throw new BadRequestException(
              `SignatureItem _id ${entryId} not found in cart`,
            );
          }
          if (existing.item.toString() !== itemId) {
            throw new BadRequestException(
              `Mismatched item: existing _id ${entryId} does not match item ${itemId}`,
            );
          }
        } else {
          const duplicate = cartSignatureItems.find(
            (cs) => cs.item.toString() === itemId,
          );
          if (duplicate) {
            throw new BadRequestException(
              `Item ${itemId} already exists in cart with a different _id`,
            );
          }
        }

        const dbItem = await this.signatureItemService.findById(item.item);
        if (!dbItem || dbItem.availableQuantity < item.quantity) {
          throw new BadRequestException(
            `Not enough available quantity for item: ${item.item}`,
          );
        }
      }),
    );
  }

  private mergeItems<T extends { _id?: Types.ObjectId; quantity: number }>(
    existingItems: T[],
    updates: T[],
    identifier: keyof T,
  ): T[] {
    const updatedMap = new Map<string, T | null>();

    for (const update of updates) {
      const key =
        update._id?.toString() ?? (update[identifier] as Types.ObjectId).toString();

      if (update.quantity <= 0) {
        updatedMap.set(key, null);
      } else {
        updatedMap.set(key, update);
      }
    }

    const merged: T[] = [];

    for (const existing of existingItems) {
      const key =
        existing._id?.toString() ??
        (existing[identifier] as Types.ObjectId).toString();

      const updated = updatedMap.get(key);

      if (updated === undefined) {
        merged.push(existing); // keep as is
      } else if (updated !== null) {
        merged.push({
          ...existing,
          ...updated,
          [identifier]: new Types.ObjectId(updated[identifier] as any),
        });
        updatedMap.delete(key);
      }
      // else (null) => skip (delete)
    }

    // Add new items that didn't match any existing
    for (const item of updatedMap.values()) {
      if (item) {
        merged.push({
          ...item,
          [identifier]: new Types.ObjectId(item[identifier] as any),
        });
      }
    }

    return merged;
  }

  async removeStock(cartId: string, stockId: string) {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) throw new NotFoundException('Cart not found');
    cart.stocks = cart.stocks.filter(
      (s) => s._id && s._id.toString() !== stockId,
    );

    await this.calculateTotalPrice(cart);
    return cart.save();
  }

  async removeSignatureItem(cartId: string, itemId: string) {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) throw new NotFoundException('Cart not found');
    cart.signatureItems = cart.signatureItems.filter(
      (item) => item._id && item._id.toString() !== itemId,
    );
    await this.calculateTotalPrice(cart);
    return cart.save();
  }
}
