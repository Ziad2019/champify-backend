import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCountryDto } from './dto/create-country.dto';
import { UpdateCountryDto } from './dto/update-country.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Country } from './schema/country.schema';
import { Model } from 'mongoose';

@Injectable()
export class CountriesService {
  constructor(
    @InjectModel(Country.name) private countryModel: Model<CreateCountryDto>
  ) {}
  create(countryData: CreateCountryDto) {
    const newCountry = new this.countryModel(countryData);
    return newCountry.save();
  }

  findAll() {
    return this.countryModel.find();
  }

  async findOne(id: string) {
    const country = await this.countryModel.findOne({ _id: id }).exec();

    if (!country) {
      throw new NotFoundException(`Country with id #${id} not found`);
    }

    return country;
  }

  async update(id: string, updateCountryDto: UpdateCountryDto) {
    const updatedCountry = await this.countryModel
      .findByIdAndUpdate(
        id,
        { $set: updateCountryDto },
        { new: true } // This option returns the updated document
      )
      .exec();

    if (!updatedCountry) {
      throw new NotFoundException(`Country with id #${id} not found`);
    }

    return updatedCountry;
  }

  async remove(id: string) {
    const deletedCountry = await this.countryModel.findByIdAndDelete(id).exec();

    if (!deletedCountry) {
      throw new Error(`Country with id #${id} not found`);
    }

    return {
      message: `Country with id #${id} has been successfully deleted`,
      deletedCountry,
    };
  }
}
