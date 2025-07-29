import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Attachment } from './attachment.schema';
import { CreateAttachmentDto } from './dtos/create-attachment.dto';
import { UpdateAttachmentDto } from './dtos/update-attachment.dto';

@Injectable()
export class AttachmentService {
  constructor(
    @InjectModel(Attachment.name) private attachmentModel: Model<Attachment>,
  ) {}

  async create(createAttachmentDto: CreateAttachmentDto): Promise<Attachment> {
    return await this.attachmentModel.create(createAttachmentDto);
  }

  async findAttachmentsForUser(userId: string): Promise<Attachment[]> {
    return await this.attachmentModel.find({ user: userId });
  }

  async updateOne(id: string, updateAttachmentDto: UpdateAttachmentDto) {
    const attachment = await this.attachmentModel.findByIdAndUpdate(
      id,
      updateAttachmentDto,
      { new: true },
    );
    if (!attachment) {
      throw new NotFoundException(
        'There is no attachment exist for this id...',
      );
    }
    return attachment;
  }
}
