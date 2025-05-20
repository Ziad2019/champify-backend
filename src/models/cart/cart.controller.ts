import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@Controller('carts')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  create(@Body() createCartDto: CreateCartDto) {
    return this.cartService.create(createCartDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cartService.findOne(id);
  }

  // @Get('investor/:investorId')
  // findByinvestor(@Param('investorId') investorId: string) {
  //   return this.cartService.findByInvestor(investorId);
  // }

  @Delete(':id')
  clear(@Param('id') id: string) {
    return this.cartService.clear(id);
  }
  
  
}
