import { Module } from '@nestjs/common';
import { AthleteService } from './athlete.service';
import { AthleteController } from './athlete.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Athlete, AthleteSchema } from './athlete.schema';
import { SportModule } from '../sport/sport.module';
import { CountryModule } from '../country/country.module';
import { SocialMediaModule } from '../social-media/social-media.module';
import { ItemModule } from '../item/item.module';
import { CategoryModule } from '../category/category.module';
import { RankModule } from '../rank/rank.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Athlete.name, schema: AthleteSchema }]),
    SportModule,
    CountryModule,
    SocialMediaModule,
    ItemModule,
    CategoryModule,
    RankModule,
  ],
  controllers: [AthleteController],
  providers: [AthleteService],
  exports: [AthleteService],
})
export class AthleteModule {}
