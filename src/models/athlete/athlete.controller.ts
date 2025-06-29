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
    const {
      sport,
      rank,
      country,
      age,
      gender,
      search,
      page = 1,
      limit = 10,
      sort = '-createdAt',
      ...otherFilters
    } = query;

    // Build filters object
    const filters: any = {
      ...(sport && { sport }),
      ...(rank && { rank }),
      ...(country && { country }),
      ...(gender && { gender }),
      ...otherFilters,
    };

    // Handle age range filter
    if (age && age.includes('-')) {
      const [minAge, maxAge] = age.split('-').map(Number);
      const currentDate = new Date();
      filters.dateOfBirth = {
        $gte: new Date(currentDate.getFullYear() - maxAge - 1, 0, 1),
        $lte: new Date(currentDate.getFullYear() - minAge, 11, 31),
      };
    }

    // Handle search filter
    if (search) {
      filters.$or = [
        { 'name_en.en': { $regex: search, $options: 'i' } },
        { name_en: { $regex: search, $options: 'i' } },
        { 'name_ar.ar': { $regex: search, $options: 'i' } },
        { name_ar: { $regex: search, $options: 'i' } },
      ];
    }

    // Build and execute query
    const baseQuery = this.athleteService.model
      .find(filters)
      .populate('sport rank category country stockInfo signatureItems')
      .populate({ path: 'socialMedia.media', model: 'SocialMedia' })
      .sort(sort);

    return await paginate(baseQuery, { page, perPage: limit });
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
