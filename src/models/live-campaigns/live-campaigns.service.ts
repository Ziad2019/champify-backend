import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { LiveCampaign } from './live-campaign.schema';

@Injectable()
export class LiveCampaignService {
  constructor(
    @InjectModel(LiveCampaign.name)
    private readonly campaignModel: Model<LiveCampaign>,
  ) {}

  async findAll(query: any) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';
    const filter: any = {};
    if (query?.athlete) filter.athlete = query.athlete;
    const result: any = await (this.campaignModel as any).paginate(
      filter,
      { page, limit, sort, lean: false },
    );
    return result;
  }

  async findOne(id: string) {
    const doc = await this.campaignModel.findById(id);
    if (!doc) throw new NotFoundException('Campaign not found');
    return doc;
  }

  async create(body: any, video?: string) {
    const payload: any = { ...body };
    if (video) payload.video = video;
    return this.campaignModel.create(payload);
  }

  async update(id: string, body: any, video?: string) {
    const payload: any = { ...body };
    if (video) payload.video = video;
    const updated = await this.campaignModel.findByIdAndUpdate(id, payload, {
      new: true,
    });
    if (!updated) throw new NotFoundException('Campaign not found');
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.campaignModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Campaign not found');
    return { success: true };
  }
}



