import {
  Controller,
  Body,
  Get,
  UseInterceptors,
  UploadedFiles,
  Param,
  Put,
  Query,
  Post,
} from '@nestjs/common';
import { AthleteService } from './athlete.service';
import { createGenericFilesInterceptor } from '../../shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateAthleteDto } from './dtos/update-athlete.dto';
import { CreateAthleteDto } from './dtos/create-athlete.dto';
import { paginate } from 'nestjs-paginate-mongo';

@Controller('athletes')
export class AthleteController {
  constructor(private readonly athleteService: AthleteService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/athletes'))
  create(
    @Body() createAthleteDto: CreateAthleteDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createAthleteDto, files);
    return this.athleteService.create(createAthleteDto);
  }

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
    // Simple query with all fields populated
    const baseQuery = this.athleteService.model
      .find()
      .populate('sport rank category country stockInfo signatureItems')
      .populate({
        path: 'socialMedia.media',
        model: 'SocialMedia',
      });

    // Use nestjs-paginate-mongo for pagination
    return await paginate(baseQuery, {
      page: query.page || 1,
      limit: query.limit || 10,
      sort: query.sort || '-createdAt',
      ...query,
    });
  }

  @Get('categories-count')
  async calcCategoriesCount() {
    return await this.athleteService.getCategoryCounts();
  }

  @Get('/:id')
  async findOne(@Param('id') athleteId: string) {
    return await this.athleteService.findOne(athleteId);
  }
}
