import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Title } from './title.schema';
import { CreateTitleDto } from './dto/create-title.dto';
import { UpdateTitleDto } from './dto/update-title.dto';

@Injectable()
export class TitleService {
  constructor(@InjectModel(Title.name) private titleModel: Model<Title>) {}

  async create(dto: CreateTitleDto): Promise<Title> {
    return this.titleModel.create(dto as any);
  }

  async findAll(query?: any): Promise<any> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';

    const result: any = await (this.titleModel as any).paginate(
      {},
      { page, limit, sort, lean: false },
    );
    return result;
  }

  async findAllRaw(): Promise<Title[]> {
    return this.titleModel.find().lean();
  }

  async findOne(id: string): Promise<Title> {
    const doc = await this.titleModel.findById(id);
    if (!doc) throw new NotFoundException(`Title with id ${id} not found`);
    return doc;
  }

  async update(id: string, dto: UpdateTitleDto): Promise<Title> {
    const updated = await this.titleModel.findByIdAndUpdate(id, dto as any, {
      new: true,
    });
    if (!updated) throw new NotFoundException(`Title with id ${id} not found`);
    return updated;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.titleModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException(`Title with id ${id} not found`);
    return { deleted: true };
  }
}






