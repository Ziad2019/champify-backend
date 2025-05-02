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
import { AthleteCardService } from '../athlete-card/athlete-card.service';
import { InvestorStockService } from 'src/models/investor-stock/investor-stock.service';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<Cart>,
    private readonly athleteCardService: AthleteCardService,
    @Inject(forwardRef(() => InvestorStockService))
    private readonly investorStockService: InvestorStockService,
  ) {}

  async create(createCartDto: CreateCartDto) {
    const [cart, athleteCardInfo] = await Promise.all([
      this.cartModel.findOne({ investor: createCartDto.investor }),
      this.athleteCardService.findByAthlete(createCartDto.athlete),
    ]);

    // check if investor has an active cart
    if (cart && cart.status == 'active') {
      throw new BadRequestException(
        'This investor already has an active cart...',
      );
    }

    // if investor buy the cart from market place
    if (createCartDto.stockBelongTo) {
      const stockOwner = await this.investorStockService.findById(
        createCartDto.stockBelongTo,
      );
      if (stockOwner.cardsQuantity < createCartDto.cardsQuantity) {
        throw new BadRequestException('There is no available cards...');
      }
    }

    // if investor doesn't buy from the market place
    else {
      // check if there is no available cards
      if (athleteCardInfo.availableQuantity < createCartDto.cardsQuantity) {
        throw new BadRequestException(
          "This athelte doesn't have available cards...",
        );
      }
    }

    const currrentCart = await this.cartModel.create(createCartDto);
    await this.calculateTotalPrice(currrentCart, athleteCardInfo.priceUsd);
    return currrentCart;
  }

  async findOne(id: string) {
    const cart = await this.cartModel.findById(id);
    if (!cart) {
      throw new NotFoundException('No cart exsist for this id...');
    }
    await this.calculateTotalPrice(cart);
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

  async update(id: string, updateCartDto: any) {
    const athleteCardInfo = await this.checkAvailableCards(id, updateCartDto);
    const cart = await this.cartModel.findByIdAndUpdate(id, updateCartDto, {
      new: true,
    });
    await this.calculateTotalPrice(cart, athleteCardInfo.priceUsd);
    return cart;
  }

  async clear(id: string) {
    return await this.cartModel.findByIdAndDelete(id);
  }

  private async calculateTotalPrice(cart: Cart, cardPrice = null) {
    let athleteCardInfo;
    if (!cardPrice) {
      athleteCardInfo = await this.athleteCardService.findByAthlete(
        cart.athlete.toString(),
      );
    }
    const totalPrice =
      cart.cardsQuantity * (cardPrice ? cardPrice : athleteCardInfo.priceUsd);
    cart.totalPrice = totalPrice;
    await cart.save();
  }

  private async checkAvailableCards(cartId: string, cartDto: any) {
    const cart = await this.cartModel.findById(cartId);
    if (!cart) {
      throw new NotFoundException('No cart exsit for this id');
    }
    const athleteCardInfo = await this.athleteCardService.findByAthlete(
      cart.athlete.toString(),
    );
    if (
      cartDto.cardsQuantity &&
      cartDto.cardsQuantity > athleteCardInfo.availableQuantity
    ) {
      throw new BadRequestException(
        "This athelte doesn't have available cards...",
      );
    }

    return athleteCardInfo;
  }
}
