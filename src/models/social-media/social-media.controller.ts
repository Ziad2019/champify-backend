import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseInterceptors,
  UploadedFiles,
  Query,
} from '@nestjs/common';
import { SocialMediaService } from './social-media.service';
import { CreateSocialMediaDto } from './dtos/create-social-media.dto';
import { UpdateSocialMediaDto } from './dtos/update-social-media.dto';
import { SocialMedia } from './social-media.schema';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Social Media')
@Controller('social-media')
export class SocialMediaController {
  constructor(private readonly socialMediaService: SocialMediaService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/social-media'))
  async create(
    @Body() createSocialMediaDto: CreateSocialMediaDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<SocialMedia> {
    processUploadedFiles(createSocialMediaDto, files);
    return await this.socialMediaService.create(createSocialMediaDto);
  }

  @Get()
  async findAll(@Query() query: any) {
    return await this.socialMediaService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SocialMedia> {
    return await this.socialMediaService.findOne(id);
  }

  @Put(':id')
  @UseInterceptors(createGenericFilesInterceptor('./uploads/social-media'))
  async update(
    @Param('id') id: string,
    @Body() updateSocialMediaDto: UpdateSocialMediaDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<SocialMedia> {
    processUploadedFiles(updateSocialMediaDto, files);
    return await this.socialMediaService.updateOne(id, updateSocialMediaDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.socialMediaService.remove(id);
  }
}
