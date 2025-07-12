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

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Cart> {
    return this.cartService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCartDto: UpdateCartDto) {
    return this.cartService.update(id, updateCartDto);
  }

  @Delete(':id')
  clear(@Param('id') id: string) {
    return this.cartService.clear(id);
  }
  
  @Delete(':id/stock/:stockId')
  async removeStock(
    @Param('id') cartId: string,
    @Param('stockId') stockId: string,
  ) {
    return this.cartService.removeStock(cartId, stockId);
  }

  @Delete(':id/signature-item/:itemId')
  async removeSignatureItem(
    @Param('id') cartId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.cartService.removeSignatureItem(cartId, itemId);
  }
}
