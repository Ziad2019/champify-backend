import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  UploadedFiles,
  Param,
} from '@nestjs/common';
import { CampaignService } from './campaign.service';
import { CreateCampaignDto } from './dtos/create-campaign.dto';
import { createGenericFilesInterceptor } from '../../shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';

@Controller('campaigns')
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/campaigns'))
  async create(
    @Body() createCampaignDto: CreateCampaignDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createCampaignDto, files);
    return this.campaignService.create(createCampaignDto);
  }

  @Get('/:athleteId')
  async findByAthlete(@Param('athleteId') athleteId: string) {
    return this.campaignService.findByAthlete(athleteId);
  }
}
