import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SportService } from './sport.service';
import { SportController } from './sport.controller';
import { Sport, SportSchema } from './sport.schema';
import {
  SportRanks,
  SportRanksSchema,
} from '../sport-ranks/sport-ranks.schema';
import { Title, TitleSchema } from '../titles/title.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Sport.name, schema: SportSchema },
      { name: SportRanks.name, schema: SportRanksSchema },
      { name: Title.name, schema: TitleSchema },
    ]),
  ],
  controllers: [SportController],
  providers: [SportService],
  exports: [SportService],
})
export class SportModule {}
