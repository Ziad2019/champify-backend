import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SportService } from './sport.service';
import { SportController } from './sport.controller';
import { Sport, SportSchema } from './sport.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Sport.name, schema: SportSchema }]),
  ],
  controllers: [SportController],
  providers: [SportService],
  exports: [SportService],
})
export class SportModule {}
