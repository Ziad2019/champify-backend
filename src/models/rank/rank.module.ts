import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RankService } from './rank.service';
import { RankController } from './rank.controller';
import { Rank, RankSchema } from './rank.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Rank.name, schema: RankSchema }]),
  ],
  controllers: [RankController],
  providers: [RankService],
  exports: [RankService],
})
export class RankModule {}
