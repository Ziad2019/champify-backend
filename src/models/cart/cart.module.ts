import { forwardRef, Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Cart, CartSchema } from './cart.schema';
import { Athlete, AthleteSchema } from '../athlete/athlete.schema';
import { StockModule } from '../stock/stock.module';
import { CartController } from './cart.controller';
import { InvestorStockModule } from '../investor-stock/investor-stock.module';
import { SignatureItemsModule } from '../signature-items/signature-items.module';
import { AthleteModule } from '../athlete/athlete.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Cart.name, schema: CartSchema },
      { name: Athlete.name, schema: AthleteSchema },
    ]),
    StockModule,
    SignatureItemsModule,
    AthleteModule,
    forwardRef(() => InvestorStockModule),
  ],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}
