import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SocialMedia } from './social-media.schema';
import { CreateSocialMediaDto } from './dtos/create-social-media.dto';
import { UpdateSocialMediaDto } from './dtos/update-social-media.dto';

@Injectable()
export class SocialMediaService {
  constructor(
    @InjectModel(SocialMedia.name) private socialMediaModel: Model<SocialMedia>,
  ) {}

  async create(createDto: CreateSocialMediaDto): Promise<SocialMedia> {
    return await this.socialMediaModel.create(createDto);
  }

  async findAll(query?: any): Promise<any> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';

    const result: any = await (this.socialMediaModel as any).paginate(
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

  async findOne(id: string): Promise<SocialMedia> {
    const socialMedia = await this.socialMediaModel.findById(id);
    if (!socialMedia) {
      throw new NotFoundException(
        `Social media account with ID ${id} not found`,
      );
    }
    return socialMedia;
  }

  async updateOne(
    id: string,
    updateSocialMediaDto: UpdateSocialMediaDto,
  ): Promise<SocialMedia> {
    const socialMedia = await this.socialMediaModel.findByIdAndUpdate(
      id,
      updateSocialMediaDto,
      { new: true },
    );
    if (!socialMedia) {
      throw new NotFoundException(
        `Social media account with ID ${id} not found`,
      );
    }
    return socialMedia;
  }

  async remove(id: string): Promise<void> {
    const result = await this.socialMediaModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException(
        `Social media account with ID ${id} not found`,
      );
    }
  }
}
