import { forwardRef, Module } from '@nestjs/common';
import { InvestorStockService } from './investor-stock.service';
import { InvestorStockController } from './investor-stock.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { InvestorStock, InvestorStockSchema } from './investor-stock.schema';
import { CartModule } from '../cart/cart.module';
import { AthleteCardModule } from '../athlete-card/athlete-card.module';
import { AthleteModule } from '../athlete/athlete.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InvestorStock.name, schema: InvestorStockSchema },
    ]),
    forwardRef(() => CartModule),
    AthleteCardModule,
    AthleteModule,
  ],
  controllers: [InvestorStockController],
  providers: [InvestorStockService],
  exports: [InvestorStockService], // Make sure to export the service
})
export class InvestorStockModule {}
