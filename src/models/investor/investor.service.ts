import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateInvestorDto } from './dto/update-investor.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Investor } from './investor.schema';

@Injectable()
export class InvestorService {
  constructor(
    @InjectModel(Investor.name) private investorModel: Model<Investor>,
  ) {}
  async create(createInvestorDto: any) {
    return await this.investorModel.create(createInvestorDto);
  }

  async findAll(): Promise<Investor[]> {
    return await this.investorModel.find();
  }

  async findOne(id: string) {
    const investor = await this.investorModel.findById(id);
    if (!investor) {
      throw new NotFoundException('No investor exist with this id...');
    }
    return investor;
  }

  async update(id: string, updateInvestorDto: UpdateInvestorDto) {
    const investor = await this.investorModel.findByIdAndUpdate(
      id,
      updateInvestorDto,
      { new: true },
    );
    if (!investor) {
      throw new NotFoundException('No investor exist with this id...');
    }
    return investor;
  }
}
