import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Sport } from './sport.schema';
import { SportRanks } from '../sport-ranks/sport-ranks.schema';
import { Title } from '../titles/title.schema';
import { CreateSportDto } from './dto/create-sport.dto';
import { UpdateSportDto } from './dto/update-sport.dto';
// import { APIFeatures } from 'src/shared/utils/api-features.utils';

@Injectable()
export class SportService {
  constructor(
    @InjectModel(Sport.name) private sportModel: Model<Sport>,
    @InjectModel(SportRanks.name) private sportRanksModel: Model<SportRanks>,
    @InjectModel(Title.name) private titleModel: Model<Title>,
  ) {}

  async create(createSportDto: CreateSportDto): Promise<Sport> {
    const payload: any = { ...createSportDto };
    if (!payload.name && payload.name_en) {
      payload.name = payload.name_en;
    }
    if (Array.isArray(payload.ranks)) {
      // ensure unique and castable ids
      payload.ranks = [...new Set(payload.ranks.map((id: any) => String(id)))];
    }
    if (Array.isArray(payload.titles)) {
      payload.titles = [
        ...new Set(payload.titles.map((id: any) => String(id))),
      ];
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
        populate: [
          { path: 'ranks', select: 'name_en name_ar' },
          { path: 'titles', select: 'name_en name_ar logo' },
        ],
        lean: false,
      },
    );
    return result;
  }

  async findAllRaw(): Promise<Sport[]> {
    return this.sportModel
      .find()
      .populate({ path: 'ranks', select: 'name_en name_ar' })
      .populate({ path: 'titles', select: 'name_en name_ar logo' });
  }

  async findOne(id: string): Promise<Sport> {
    const sport = await this.sportModel
      .findById(id)
      .populate({ path: 'ranks', select: 'name_en name_ar' })
      .populate({ path: 'titles', select: 'name_en name_ar logo' });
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

  async getRanksForSport(sportId: string): Promise<SportRanks[]> {
    // First verify the sport exists
    const sport = await this.sportModel.findById(sportId);
    if (!sport) {
      throw new NotFoundException(`Sport with id ${sportId} not found`);
    }

    // Get all sport ranks that are associated with this sport
    // Since the sport.ranks field contains ObjectIds of SportRanks, we need to find all SportRanks
    // that are referenced in any sport's ranks array
    const ranks = await this.sportRanksModel
      .find({
        _id: { $in: sport.ranks },
      })
      .sort({ createdAt: 1 });

    return ranks;
  }

  async getRanksForSportPaginated(sportId: string, query: any) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const sport = await this.sportModel.findById(sportId);
    if (!sport) {
      throw new NotFoundException(`Sport with id ${sportId} not found`);
    }
    const result: any = await (this.sportRanksModel as any).paginate(
      { _id: { $in: sport.ranks } },
      { page, limit, sort: '-createdAt', lean: false },
    );
    return result;
  }

  async getTitlesForSport(sportId: string) {
    const sport = await this.sportModel.findById(sportId);
    if (!sport) {
      throw new NotFoundException(`Sport with id ${sportId} not found`);
    }
    const titles = await this.titleModel
      .find({ _id: { $in: sport.titles } })
      .sort({ createdAt: 1 })
      .select('name_en name_ar logo');
    return titles;
  }
}
