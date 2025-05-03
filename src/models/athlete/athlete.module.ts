import { Module } from '@nestjs/common';
import { AthleteService } from './athlete.service';
import { AthleteController } from './athlete.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Athlete, AthleteSchema } from './athlete.schema';
import { SocialMediaModule } from '../social-media/social-media.module';
import { ItemModule } from '../item/item.module';
import { AthleteCardModule } from '../athlete-card/athlete-card.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Athlete.name, schema: AthleteSchema }]),
    SocialMediaModule,
    ItemModule,
    AthleteCardModule,
  ],
  controllers: [AthleteController],
  providers: [AthleteService],
  exports: [AthleteService],
})
export class AthleteModule {}
