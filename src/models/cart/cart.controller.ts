import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';

@Controller('carts')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  create(@Body() createCartDto: CreateCartDto) {
    return this.cartService.create(createCartDto);
  }

  @Get(':id/debug')
  async debugCart(@Param('id') id: string) {
    const cartModel = this.cartService['cartModel'];
    
    // Raw data
    const rawCart = await cartModel.findById(id);
    
    // Try populate
    const populatedCart = await cartModel.findById(id).populate('stocks.athlete');
    
    return {
      raw: rawCart,
      populated: populatedCart,
      stocksRaw: rawCart?.stocks,
      stocksPopulated: populatedCart?.stocks,
    };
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
