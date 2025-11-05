// cart.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  Query,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { ApiTags } from '@nestjs/swagger';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@ApiTags('Carts')
@Controller('carts')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  create(@Body() dto: CreateCartDto) {
    return this.cartService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCartDto) {
    return this.cartService.update(id, dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cartService.findOne(id);
  }

  @Get()
  findByInvestor(@Query('investor') investor: string) {
    return this.cartService.findByInvestor(investor);
  }

  @Delete(':id')
  clear(@Param('id') id: string) {
    return this.cartService.clear(id);
  }

  @Delete(':id/:refType/:refId')
  removeItem(
    @Param('id') cartId: string,
    @Param('refType') refType: 'Athlete' | 'SignatureItems',
    @Param('refId') refId: string,
  ) {
    return this.cartService.removeItem(cartId, refType, refId);
  }
}
