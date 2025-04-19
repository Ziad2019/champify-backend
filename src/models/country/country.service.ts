import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Country } from './country.schema';
import { CreateCountryDto } from './dto/create-country.dto';

@Injectable()
export class CountryService {
  constructor(
    @InjectModel(Country.name) private countryModel: Model<Country>,
  ) {}

  async create(createCountryDto: CreateCountryDto): Promise<Country> {
    return await this.countryModel.create(createCountryDto);
  }

  async findAll(): Promise<Country[]> {
    return await this.countryModel.find();
  }

  async findOne(id: string): Promise<void> {
    const country = await this.countryModel.findById(id);
    if (!country) {
      throw new NotFoundException(`Country with id not found`);
    }
  }
}
