import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SportRanks } from './sport-ranks.schema';
import { CreateSportRanksDto } from './dto/sport-ranks.dto';
import { UpdateSportRanksDto } from './dto/update-sport-ranks.dto';

@Injectable()
export class SportRanksService {
  constructor(
    @InjectModel(SportRanks.name) private rankModel: Model<SportRanks>,
  ) {}

  async create(createRankDto: CreateSportRanksDto): Promise<SportRanks> {
    const created = await this.rankModel.create(createRankDto as any);
    return created;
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

  async findOne(id: string): Promise<SportRanks> {
    const rank = await this.rankModel.findById(id);
    if (!rank) throw new NotFoundException(`Rank with id ${id} not found`);
    return rank;
  }

  async findAllRaw(): Promise<SportRanks[]> {
    return this.rankModel.find().lean();
  }

  async update(
    id: string,
    updateRankDto: UpdateSportRanksDto,
  ): Promise<SportRanks> {
    const updated = await this.rankModel.findByIdAndUpdate(
      id,
      updateRankDto as any,
      { new: true },
    );
    if (!updated) throw new NotFoundException(`Rank with id ${id} not found`);
    return updated;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.rankModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException(`Rank with id ${id} not found`);
    return { deleted: true };
  }
}
