import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Sport } from './sport.schema';
import { CreateSportDto } from './dto/create-sport.dto';
import { UpdateSportDto } from './dto/update-sport.dto';
// import { APIFeatures } from 'src/shared/utils/api-features.utils';

@Injectable()
export class SportService {
  constructor(@InjectModel(Sport.name) private sportModel: Model<Sport>) {}

  async create(createSportDto: CreateSportDto): Promise<Sport> {
    const payload: any = { ...createSportDto };
    if (!payload.name && payload.name_en) {
      payload.name = payload.name_en;
    }
    if (Array.isArray(payload.ranks)) {
      // ensure unique and castable ids
      payload.ranks = [...new Set(payload.ranks.map((id: any) => String(id)))];
    }
    const createdSport = await this.sportModel.create(payload);
    return createdSport;
  }

  async findAll(query: any): Promise<any> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';

    const result: any = await (this.sportModel as any).paginate(
      {},
      {
        page,
        limit,
        sort,
        populate: [{ path: 'ranks', select: 'name_en name_ar' }],
        lean: false,
      },
    );
    return result;
  }

  async findAllRaw(): Promise<Sport[]> {
    return this.sportModel.find().populate({
      path: 'ranks',
      select: 'name_en name_ar',
    });
  }

  async findOne(id: string): Promise<Sport> {
    const sport = await this.sportModel
      .findById(id)
      .populate({ path: 'ranks', select: 'name_en name_ar' });
    if (!sport) {
      throw new NotFoundException(`Sport with id ${id} not found`);
    }
    return sport;
  }

  async update(id: string, updateSportDto: UpdateSportDto): Promise<Sport> {
    const updatedSport = await this.sportModel.findByIdAndUpdate(
      id,
      updateSportDto,
      { new: true },
    );

    if (!updatedSport) {
      throw new NotFoundException(`Sport with id ${id} not found`);
    }

    return updatedSport;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.sportModel.findByIdAndDelete(id);

    if (!result) {
      throw new NotFoundException(`Sport with id ${id} not found`);
    }

    return { deleted: true };
  }
}
