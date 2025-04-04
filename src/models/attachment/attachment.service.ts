import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Attachment } from './attachment.schema';
import { CreateAttachmentDto } from './dtos/create-attachment.dto';

@Injectable()
export class AttachmentService {
  constructor(
    @InjectModel(Attachment.name) private attachmentModel: Model<Attachment>,
  ) {}

  async create(createAttachmentDto: CreateAttachmentDto): Promise<Attachment> {
    return await this.attachmentModel.create(createAttachmentDto);
  }

  async findByAthlete(athleteId: string): Promise<Attachment[]> {
    return await this.attachmentModel.find({ athlete: athleteId });
  }
}
