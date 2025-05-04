import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AthleteService } from './athlete.service';
import { AthleteController } from './athlete.controller';
import { Athlete, AthleteSchema } from './athlete.schema';
import { SocialMediaModule } from '../social-media/social-media.module';
import { ItemModule } from '../item/item.module';
import { AthleteCardModule } from '../athlete-card/athlete-card.module';
import { Sport, SportSchema } from '../sport/sport.schema';
import { Rank, RankSchema } from '../rank/rank.schema';
import { Country, CountrySchema } from '../country/country.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Athlete.name, schema: AthleteSchema },
      { name: Sport.name, schema: SportSchema },
      { name: Rank.name, schema: RankSchema },
      { name: Country.name, schema: CountrySchema },
    ]),
    SocialMediaModule,
    ItemModule,
    AthleteCardModule,
  ],
  controllers: [AthleteController],
  providers: [AthleteService],
  exports: [AthleteService],
})
export class AthleteModule {}
