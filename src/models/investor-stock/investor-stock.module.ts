import { forwardRef, Module } from '@nestjs/common';
import { InvestorStockService } from './investor-stock.service';
import { InvestorStockController } from './investor-stock.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { InvestorStock, InvestorStockSchema } from './investor-stock.schema';
import { CartModule } from '../cart/cart.module';
import { StockModule } from '../stock/stock.module';
import { AthleteModule } from '../athlete/athlete.module';
import { ItemModule } from '../item/item.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InvestorStock.name, schema: InvestorStockSchema },
    ]),
    forwardRef(() => CartModule),
    StockModule,
    AthleteModule,
    ItemModule
  ],
  controllers: [InvestorStockController],
  providers: [InvestorStockService],
  exports: [InvestorStockService], // Make sure to export the service
})
export class InvestorStockModule {}
