import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RanksService } from './rank.service';
import { RankController } from './rank.controller';
import { Rank as RankModel, RankSchema } from './rank.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: RankModel.name, schema: RankSchema }]),
  ],
  controllers: [RankController],
  providers: [RanksService],
  exports: [RanksService],
})
export class RankModule {}
