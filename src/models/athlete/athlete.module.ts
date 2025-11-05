import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AthleteService } from './athlete.service';
import { AthleteController } from './athlete.controller';
import { Athlete, AthleteSchema } from './athlete.schema';
import { SocialMediaModule } from '../social-media/social-media.module';
import { SignatureItemsModule } from '../signature-items/signature-items.module';
import { StockModule } from '../stock/stock.module';
import { Sport, SportSchema } from '../sport/sport.schema';
import { Rank as RankModel, RankSchema } from '../ranks/rank.schema';
import { Country, CountrySchema } from '../country/country.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Athlete.name, schema: AthleteSchema },
      { name: Sport.name, schema: SportSchema },
      { name: RankModel.name, schema: RankSchema },
      { name: Country.name, schema: CountrySchema },
    ]),
    SocialMediaModule,
    SignatureItemsModule,
    StockModule,
  ],
  controllers: [AthleteController],
  providers: [AthleteService],
  exports: [AthleteService],
})
export class AthleteModule {}
