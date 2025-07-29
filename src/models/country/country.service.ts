import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Country } from './country.schema';
import { CreateCountryDto } from './dto/create-country.dto';
import { UpdateCountryDto } from './dto/update-country.dto';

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

  async findOne(id: string): Promise<Country> {
    const country = await this.countryModel.findById(id);
    if (!country) {
      throw new NotFoundException(`Country with id ${id} not found`);
    }
    return country;
  }

  async update(
    id: string,
    updateCountryDto: UpdateCountryDto,
  ): Promise<Country> {
    const updatedCountry = await this.countryModel.findByIdAndUpdate(
      id,
      updateCountryDto,
      { new: true },
    );

    if (!updatedCountry) {
      throw new NotFoundException(`Country with id ${id} not found`);
    }

    return updatedCountry;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.countryModel.findByIdAndDelete(id);

    if (!result) {
      throw new NotFoundException(`Country with id ${id} not found`);
    }

    return { deleted: true };
  }
}
