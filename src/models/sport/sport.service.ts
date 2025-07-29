import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Sport } from './sport.schema';
import { CreateSportDto } from './dto/create-sport.dto';
import { UpdateSportDto } from './dto/update-sport.dto';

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

  async findOne(id: string): Promise<Sport> {
    const sport = await this.sportModel.findById(id);
    if (!sport) {
      throw new NotFoundException(`Sport with id ${id} not found`);
    }
    return sport;
  }

  async update(id: string, updateSportDto: UpdateSportDto): Promise<Sport> {
    const updatedSport = await this.sportModel.findByIdAndUpdate(
      id,
      updateSportDto,
      { new: true },
    );

    if (!updatedSport) {
      throw new NotFoundException(`Sport with id ${id} not found`);
    }

    return updatedSport;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.sportModel.findByIdAndDelete(id);

    if (!result) {
      throw new NotFoundException(`Sport with id ${id} not found`);
    }

    return { deleted: true };
  }
}
