import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Rank as RankModel } from './rank.schema';
import { CreateRankDto } from './dto/create-rank.dto';
import { UpdateRankDto } from './dto/update-rank.dto';

@Injectable()
export class RanksService {
  constructor(
    @InjectModel(RankModel.name) private rankModel: Model<RankModel>,
  ) {}

  async create(createRankDto: CreateRankDto): Promise<RankModel> {
    const createdRank = await this.rankModel.create(createRankDto);
    return createdRank;
  }

  async findAll(query?: any): Promise<any> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';

    const result: any = await (this.rankModel as any).paginate(
      {},
      {
        page,
        limit,
        sort,
        lean: false,
      },
    );
    return result;
  }

  async findOne(id: string): Promise<RankModel> {
    const rank = await this.rankModel.findById(id);
    if (!rank) {
      throw new NotFoundException(`League with id ${id} not found`);
    }
    return rank;
  }

  async update(id: string, updateRankDto: UpdateRankDto): Promise<RankModel> {
    const updatedRank = await this.rankModel.findByIdAndUpdate(
      id,
      updateRankDto,
      { new: true },
    );

    if (!updatedRank) {
      throw new NotFoundException(`League with id ${id} not found`);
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
