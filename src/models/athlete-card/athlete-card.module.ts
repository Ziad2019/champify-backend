import { Module } from '@nestjs/common';
import { AthleteCardService } from './athlete-card.service';
import { AthleteCardController } from './athlete-card.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { AthleteCard, AthleteCardSchema } from './athlete-card.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AthleteCard.name, schema: AthleteCardSchema },
    ]),
  ],
  controllers: [AthleteCardController],
  providers: [AthleteCardService],
  exports: [AthleteCardService],
})
export class AthleteCardModule {}
