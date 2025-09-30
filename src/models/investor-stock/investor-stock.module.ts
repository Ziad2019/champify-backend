import { forwardRef, Module } from '@nestjs/common';
import { InvestorStockService } from './investor-stock.service';
import { MongooseModule } from '@nestjs/mongoose';
import { InvestorStock, InvestorStockSchema } from './investor-stock.schema';
import { CartModule } from '../cart/cart.module';
import { StockModule } from '../stock/stock.module';
import { AthleteModule } from '../athlete/athlete.module';
import { ItemModule } from '../item/item.module';
import { MarketplaceController } from './marketplace.controller';
import { InvestorStockAthleteController } from './investor-stock-athlete.controller';
import { InvestorStockItemController } from './investor-stock-item.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InvestorStock.name, schema: InvestorStockSchema },
    ]),
    forwardRef(() => CartModule),
    StockModule,
    AthleteModule,
    ItemModule,
  ],
  controllers: [
    InvestorStockAthleteController,
    InvestorStockItemController,
    MarketplaceController,
  ],
  providers: [InvestorStockService],
  exports: [InvestorStockService], // Make sure to export the service
})
export class InvestorStockModule {}
