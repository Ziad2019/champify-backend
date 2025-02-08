import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSportDto } from './dto/create-sport.dto';
import { UpdateSportDto } from './dto/update-sport.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Sport } from './schemas/sport.schema';
import { Model } from 'mongoose';

@Injectable()
export class SportsService {
  constructor(
    @InjectModel(Sport.name) private sportModel: Model<CreateSportDto>
  ) {}
  create(sportData: CreateSportDto) {
    const newSport = new this.sportModel(sportData);
    return newSport.save();
  }

  findAll() {
    return this.sportModel.find();
  }

  async findOne(id: string) {
    const sport = await this.sportModel.findOne({ _id: id }).exec();

    if (!sport) {
      throw new NotFoundException(`Sport with id #${id} not found`);
    }

    return sport;
  }

  async update(id: string, updatedSportData: UpdateSportDto) {
    const updatedSport = await this.sportModel
      .findByIdAndUpdate(
        id,
        { $set: updatedSportData },
        { new: true } // This option returns the updated document
      )
      .exec();

    if (!updatedSport) {
      throw new NotFoundException(`Sport with id #${id} not found`);
    }

    return updatedSport;
  }

  async remove(id: string) {
    const deletedSport = await this.sportModel.findByIdAndDelete(id).exec();

    if (!deletedSport) {
      throw new NotFoundException(`Sport with id #${id} not found`);
    }

    return {
      message: `Sport with id #${id} has been successfully deleted`,
      deletedSport,
    };
  }
}
