import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  Param,
  UploadedFiles,
} from '@nestjs/common';
import { AttachmentService } from './attachment.service';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';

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

  @Get(':athleteId')
  async findByAthlete(@Param('athleteId') athleteId: string) {
    return await this.attachmentService.findByAthlete(athleteId);
  }
}
