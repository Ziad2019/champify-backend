import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  Param,
  UploadedFiles,
  Put,
} from '@nestjs/common';
import { AttachmentService } from './attachment.service';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateAttachmentDto } from './dtos/update-attachment.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Attachments')
@Controller('attachments')
export class AttachmentController {
  constructor(private readonly attachmentService: AttachmentService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/attachments'))
  async create(
    @Body() createAttachmentDto: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createAttachmentDto, files);
    return await this.attachmentService.create(createAttachmentDto);
  }

  @Get(':userId')
  async findAttachmentsForUser(@Param('userId') userId: string) {
    return await this.attachmentService.findAttachmentsForUser(userId);
  }

  @Put(':id')
  @UseInterceptors(createGenericFilesInterceptor('./uploads/attachments'))
  async updateOne(
    @Param('id') id: string,
    @Body() updateAttachmentDto: UpdateAttachmentDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(updateAttachmentDto, files);
    return await this.attachmentService.updateOne(id, updateAttachmentDto);
  }
}
