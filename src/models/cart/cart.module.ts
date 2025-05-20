import { forwardRef, Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Cart, CartSchema } from './cart.schema';
import { StockModule } from '../stock/stock.module';
import { CartController } from './cart.controller';
import { InvestorStockModule } from '../investor-stock/investor-stock.module';
import { ItemModule } from '../item/item.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Cart.name, schema: CartSchema }]),
    StockModule,
    ItemModule,
    forwardRef(() => InvestorStockModule),
  ],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}
