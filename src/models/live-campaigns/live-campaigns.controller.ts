import { Body, Controller, Delete, Get, Param, Post, Put, Query, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { LiveCampaignService } from './live-campaigns.service';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';

@ApiTags('Live Campaigns')
@Controller('live-campaigns')
export class LiveCampaignController {
  constructor(private readonly service: LiveCampaignService) {}

  @Get()
  @ApiOperation({ summary: 'Paginated list of live campaigns' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sort', required: false, type: String })
  @ApiQuery({ name: 'athlete', required: false, type: String })
  findAll(@Query() query: any) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single live campaign' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create live campaign' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(createGenericFilesInterceptor('./uploads/campaigns'))
  create(@Body() body: any, @UploadedFiles() files: Express.Multer.File[]) {
    processUploadedFiles(body, files);
    return this.service.create(body, body?.video);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update live campaign' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(createGenericFilesInterceptor('./uploads/campaigns'))
  update(
    @Param('id') id: string,
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(body, files);
    return this.service.update(id, body, body?.video);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete live campaign' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}



