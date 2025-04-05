import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Sport } from './sport.schema';
import { CreateSportDto } from './dto/create-sport.dto';

@Injectable()
export class SportService {
  constructor(@InjectModel(Sport.name) private sportModel: Model<Sport>) {}

  async create(createSportDto: CreateSportDto): Promise<Sport> {
    const createdSport = await this.sportModel.create(createSportDto);
    return createdSport;
  }

  async findAll(): Promise<Sport[]> {
    return await this.sportModel.find();
  }

  async findOne(id: string): Promise<void> {
    const rank = await this.sportModel.findById(id);
    if (!rank) {
      throw new NotFoundException(`Rank with id not found`);
    }
  }
}
