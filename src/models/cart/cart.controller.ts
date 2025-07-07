import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { Cart } from './cart.schema';
import { UpdateCartDto } from './dto/update-cart.dto';

@Controller('carts')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  create(@Body() createCartDto: CreateCartDto) {
    return this.cartService.create(createCartDto);
  }

  // i just modified here so the front end can test data
  @Get(':id')
  async debugCart(@Param('id') id: string) {
    const cartModel = this.cartService['cartModel'];

    // Raw data
    const rawCart = await cartModel.findById(id);

    // Try populate
    const populatedCart = await cartModel
      .findById(id)
      .populate('stocks.athlete')
      .populate('signatureItems.item');

    return {
      // raw: rawCart,
      populated: populatedCart,
      // stocksRaw: rawCart?.stocks,
      // stocksPopulated: populatedCart?.stocks,
      // signatureItemsRaw: rawCart?.signatureItems,
      // signatureItemsPopulated: populatedCart?.signatureItems,
    };
  }
  //didn't touched old working code
  // @Get(':id/debug')
  // async debugCart(@Param('id') id: string) {
  //   const cartModel = this.cartService['cartModel'];

  //   // Raw data
  //   const rawCart = await cartModel.findById(id);

  //   // Try populate
  //   const populatedCart = await cartModel
  //     .findById(id)
  //     .populate('stocks.athlete')
  //     .populate('signatureItems.item');

  //   return {
  //     raw: rawCart,
  //     populated: populatedCart,
  //     stocksRaw: rawCart?.stocks,
  //     stocksPopulated: populatedCart?.stocks,
  //     signatureItemsRaw: rawCart?.signatureItems,
  //     signatureItemsPopulated: populatedCart?.signatureItems,
  //   };
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string): Promise<Cart> {
  //   return this.cartService.findOne(id);
  // }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCartDto: UpdateCartDto) {
    return this.cartService.update(id, updateCartDto);
  }

  @Delete(':id')
  clear(@Param('id') id: string) {
    return this.cartService.clear(id);
  }
}
