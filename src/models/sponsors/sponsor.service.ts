import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Sponsor } from './sponsor.schema';
import { CreateSponsorDto } from './dto/create-sponsor.dto';
import { UpdateSponsorDto } from './dto/update-sponsor.dto';

@Injectable()
export class SponsorService {
  constructor(
    @InjectModel(Sponsor.name) private sponsorModel: Model<Sponsor>,
  ) {}

  async create(dto: CreateSponsorDto): Promise<Sponsor> {
    return this.sponsorModel.create(dto as any);
  }

  async findAll(query?: any): Promise<any> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';

    const result: any = await (this.sponsorModel as any).paginate(
      {},
      { page, limit, sort, lean: false },
    );
    return result;
  }

  async findAllRaw(): Promise<Sponsor[]> {
    return this.sponsorModel.find().lean();
  }

  async findOne(id: string): Promise<Sponsor> {
    const doc = await this.sponsorModel.findById(id);
    if (!doc) throw new NotFoundException(`Sponsor with id ${id} not found`);
    return doc;
  }

  async update(id: string, dto: UpdateSponsorDto): Promise<Sponsor> {
    const updated = await this.sponsorModel.findByIdAndUpdate(id, dto as any, {
      new: true,
    });
    if (!updated)
      throw new NotFoundException(`Sponsor with id ${id} not found`);
    return updated;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.sponsorModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException(`Sponsor with id ${id} not found`);
    return { deleted: true };
  }
}






