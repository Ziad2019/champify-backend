import { forwardRef, Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Cart, CartSchema } from './cart.schema';
import { AthleteCardModule } from '../athlete-card/athlete-card.module';
import { CartController } from './cart.controller';
import { InvestorStockModule } from '../investor-stock/investor-stock.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Cart.name, schema: CartSchema }]),
    AthleteCardModule,
    forwardRef(() => InvestorStockModule),
  ],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}
