import { Injectable, NotFoundException } from '@nestjs/common';
import { AthleteCard } from './athlete-card.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class AthleteCardService {
  constructor(
    @InjectModel(AthleteCard.name) private athleteCardModel: Model<AthleteCard>,
  ) {}

  async create(createAthleteCardDto: any): Promise<AthleteCard> {
    return await this.athleteCardModel.create(createAthleteCardDto);
  }

  async findByAthlete(athleteId: string) {
    const athlete = await this.athleteCardModel.findOne({ athlete: athleteId });
    if (!athlete) {
      throw new NotFoundException('No athlete exist for this athlete id...');
    }
    return athlete;
  }

  async updateOne(athlete: string, updateAthleteCardDto: any) {
    return await this.athleteCardModel.findOneAndUpdate(
      { athlete },
      updateAthleteCardDto,
      { new: true },
    );
  }
}
