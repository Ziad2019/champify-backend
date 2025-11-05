import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Athlete, AthleteSchema } from '../models/athlete/athlete.schema';
import { User, UserSchema } from '../models/user/user.schema';
import { Sport, SportSchema } from '../models/sport/sport.schema';
import {
  InvestorStock,
  InvestorStockSchema,
} from '../models/investor-stock/investor-stock.schema';
import {
  SignatureItems,
  SignatureItemsSchema,
} from '../models/signature-items/signature-items.schema';
import { Stock, StockSchema } from '../models/stock/stock.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Athlete.name, schema: AthleteSchema },
      { name: User.name, schema: UserSchema },
      { name: Sport.name, schema: SportSchema },
      { name: InvestorStock.name, schema: InvestorStockSchema },
      { name: SignatureItems.name, schema: SignatureItemsSchema },
      { name: Stock.name, schema: StockSchema },
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
