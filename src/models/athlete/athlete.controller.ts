import {
  Controller,
  Body,
  Get,
  UseInterceptors,
  UploadedFiles,
  Param,
  Put,
  Query,
} from '@nestjs/common';
import * as qs from 'qs';
import { AthleteService } from './athlete.service';
import { createGenericFilesInterceptor } from '../../shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateAthleteDto } from './dtos/update-athlete.dto';

@Controller('athletes')
export class AthleteController {
  constructor(private readonly athleteService: AthleteService) {}

  @Put('/:id')
  @UseInterceptors(createGenericFilesInterceptor('./uploads/athletes'))
  update(
    @Param('id') id: string,
    @Body() updateAthleteDto: UpdateAthleteDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(updateAthleteDto, files);
    return this.athleteService.update(id, updateAthleteDto);
  }

  @Get()
  async findAll(@Query() query: any) {
    const athletes = await this.athleteService.findAll(qs.parse(query));

    return {
      length: athletes.length,
      data: athletes,
    };
  }

  @Get('/:id')
  async findOne(@Param('id') athleteId: string) {
    return await this.athleteService.findOne(athleteId);
  }
}
