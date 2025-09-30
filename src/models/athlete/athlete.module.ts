import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AthleteService } from './athlete.service';
import { AthleteController } from './athlete.controller';
import { Athlete, AthleteSchema } from './athlete.schema';
import { SocialMediaModule } from '../social-media/social-media.module';
import { ItemModule } from '../item/item.module';
import { Item, ItemSchema } from '../item/item.schema';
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
      { name: Item.name, schema: ItemSchema },
    ]),
    SocialMediaModule,
    ItemModule,
    StockModule,
  ],
  controllers: [AthleteController],
  providers: [AthleteService],
  exports: [AthleteService],
})
export class AthleteModule {}
