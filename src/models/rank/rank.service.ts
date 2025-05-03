import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Rank } from './rank.schema';
import { CreateRankDto } from './dto/create-rank.dto';
import { UpdateRankDto } from './dto/update-rank.dto';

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

  async findOne(id: string): Promise<Rank> {
    const rank = await this.rankModel.findById(id);
    if (!rank) {
      throw new NotFoundException(`Rank with id ${id} not found`);
    }
    return rank;
  }

  async update(id: string, updateRankDto: UpdateRankDto): Promise<Rank> {
    const updatedRank = await this.rankModel.findByIdAndUpdate(
      id,
      updateRankDto,
      { new: true },
    );

    if (!updatedRank) {
      throw new NotFoundException(`Rank with id ${id} not found`);
    }

    return updatedRank;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.rankModel.findByIdAndDelete(id);

    if (!result) {
      throw new NotFoundException(`Rank with id ${id} not found`);
    }

    return { deleted: true };
  }
}
