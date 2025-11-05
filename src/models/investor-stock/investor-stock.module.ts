import { forwardRef, Module } from '@nestjs/common';
import { InvestorStockService } from './investor-stock.service';
import { MongooseModule } from '@nestjs/mongoose';
import { InvestorStock, InvestorStockSchema } from './investor-stock.schema';
import { CartModule } from '../cart/cart.module';
import { StockModule } from '../stock/stock.module';
import { AthleteModule } from '../athlete/athlete.module';
import { SignatureItemsModule } from '../signature-items/signature-items.module';
import { MarketplaceController } from './marketplace.controller';
import { InvestorStockAthleteController } from './investor-stock-athlete.controller';
import { InvestorStockSignatureItemsController } from './investor-stock-signature-items.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InvestorStock.name, schema: InvestorStockSchema },
    ]),
    forwardRef(() => CartModule),
    StockModule,
    AthleteModule,
    SignatureItemsModule,
  ],
  controllers: [
    InvestorStockAthleteController,
    InvestorStockSignatureItemsController,
    MarketplaceController,
  ],
  providers: [InvestorStockService],
  exports: [InvestorStockService], // Make sure to export the service
})
export class InvestorStockModule {}
