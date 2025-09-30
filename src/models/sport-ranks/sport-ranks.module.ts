import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SportRanksService } from './sport-ranks.service';
import { SportRanksController } from './sport-ranks.controller';
import { SportRanks, SportRanksSchema } from './sport-ranks.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SportRanks.name, schema: SportRanksSchema },
    ]),
  ],
  controllers: [SportRanksController],
  providers: [SportRanksService],
  exports: [SportRanksService],
})
export class SportRanksModule {}
