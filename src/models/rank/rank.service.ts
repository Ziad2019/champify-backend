import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Rank } from './rank.schema';
import { CreateRankDto } from './dto/create-rank.dto';

@Injectable()
export class RankService {
  constructor(@InjectModel(Rank.name) private rankModel: Model<Rank>) {}

  async create(createRankDto: CreateRankDto): Promise<Rank> {
    const createdRank = await this.rankModel.create(createRankDto);
    return createdRank;
  }

  async findAll(): Promise<Rank[]> {
    return await this.rankModel.find();
  }

  async findOne(id: string): Promise<void> {
    console.log(id);
    const rank = await this.rankModel.findById(id);
    console.log(rank, id);
    if (!rank) {
      throw new NotFoundException(`Rank with id not found`);
    }
  }
}
