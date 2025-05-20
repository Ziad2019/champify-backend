import { Injectable, NotFoundException } from '@nestjs/common';
import { Stock } from './stock.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class StockService {
  constructor(
    @InjectModel(Stock.name) private stockModel: Model<Stock>,
  ) {}

  async create(createStockDto: any): Promise<Stock> {
    return await this.stockModel.create(createStockDto);
  }

  async findByAthlete(athleteId: string) {
    const athlete = await this.stockModel.findOne({ athlete: athleteId });
    if (!athlete) {
      throw new NotFoundException('No stock exist for this athlete id...');
    }
    return athlete;
  }

  async updateOne(athlete: string, updateStockDto: any) {
    return await this.stockModel.findOneAndUpdate(
      { athlete },
      updateStockDto,
      { new: true },
    );
  }
}
