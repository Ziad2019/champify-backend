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
  Delete,
} from '@nestjs/common';
import * as qs from 'qs';
import { AthleteService } from './athlete.service';
import { createGenericFilesInterceptor } from '../../shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateAthleteDto } from './dtos/update-athlete.dto';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('Athletes')
@Controller('athletes')
export class AthleteController {
  constructor(private readonly athleteService: AthleteService) {}

@Post()
@ApiOperation({
  summary: 'Create athlete (multipart form-data)',
})
@ApiConsumes('multipart/form-data')
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      'sport[id]': { type: 'string', example: '68d75311dad25ec51575a65d' },
      rank: { type: 'string', example: '68d08b2c15cbb0386c4bdb18' },
      country: { type: 'string', example: '68d0250d2a384f3795789f3d' },
      name_en: { type: 'string', example: 'Novak Djokovic' },
      name_ar: { type: 'string', example: 'نوفاك دجوكوفيتش' },
      dateOfBirth: { type: 'string', example: '1987-05-22' },
      gender: { type: 'string', example: 'male' },
      image: {
        type: 'string',
        format: 'binary',
        example:
          'https://assets.aws.worldathletics.org/large/d0549cb4-68c8-41e5-87ff-e5dbe8638645.jpg',
      },
      bio_en: { type: 'string', example: 'Record Grand Slam winner' },
      bio_ar: {
        type: 'string',
        example: 'صاحب الرقم القياسي في البطولات الكبرى',
      },
      price: { type: 'number', example: 250000 },
      marketing_rights: {
        type: 'number',
        example: 15,
        description: 'percentage',
      },
      return_revenue: {
        type: 'number',
        example: 12,
        description: 'percentage',
      },

      'general_info[club_en]': {
        type: 'string',
        example: 'Belgrade Club',
      },
      'general_info[club_ar]': {
        type: 'string',
        example: 'نادي بلغراد',
      },


      'general_info[age]': { type: 'number', example: 36 },
      'general_info[height]': { type: 'number', example: 188 },
      'general_info[weight]': { type: 'number', example: 77 },

      'sports_and_achievements[national_ranking]': {
        type: 'number',
        example: 1,
      },
      'sports_and_achievements[atp]': { 
        type: 'number',
        example: 64,
        description: 'ATP world ranking',
      },
      'sports_and_achievements[prize_money]': {
        type: 'number',
        example: 180000000,
      },
      'sports_and_achievements[number_of_titles]': {
        type: 'number',
        example: 24,
      },
      'sports_and_achievements[wins]': { type: 'number', example: 1080 },
      'sports_and_achievements[loses]': { type: 'number', example: 210 },

      'sport[ranks][0][id]': {
        type: 'string',
        example: '68d7465b5ef48fc51662b42c',
      },
      'sport[ranks][0][value]': { type: 'number', example: 1 },

      'sponsors[0]': { type: 'string', example: '68d5d5a5500738bda7803e57' },

      'live_campaign[0][video]': {
        type: 'string',
        example: 'https://cdn.example.com/videos/novak-campaign.mp4',
      },
      'live_campaign[0][fund_goal]': { type: 'number', example: 1000000 },
      'live_campaign[0][investors_count]': { type: 'number', example: 3500 },
      'live_campaign[0][campaign_goal]': { type: 'number', example: 5000000 },

      'live_campaign[0][bio]': {
        type: 'string',
        example: 'Short campaign bio',
      },
      'live_campaign[0][start_date]': {
        type: 'string',
        example: '2025-12-01T00:00:00.000Z',
      },

      'bankingInfo[iban]': {
        type: 'string',
        example: 'SA4420000001234567891234',
      },
      'bankingInfo[accountNumber]': { type: 'number', example: 1234567890 },

      'stockInfo[availableQuantity]': {
        type: 'number',
        example: 5000,
      },
      'stockInfo[priceUsd]': {
        type: 'number',
        example: 9.99,
      },
    },
    required: ['sport[id]', 'name_en', 'name_ar', 'image'],
  },
})
@UseInterceptors(createGenericFilesInterceptor('./uploads/athletes'))
create(
  @Body() createAthleteDto: any,
  @UploadedFiles() files: Express.Multer.File[],
) {
  processUploadedFiles(createAthleteDto, files);
  try {
    return this.athleteService.create(createAthleteDto);
  } catch (err) {
    console.error(err);
    throw err;
  }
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
  @ApiOperation({ summary: 'Get all athletes with filters & pagination' })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search by athlete name (Arabic or English)',
    example: 'djokovic',
  })
  @ApiQuery({
    name: 'sportName',
    required: false,
    description: 'Filter by sport name',
    example: 'Tennis',
  })
  @ApiQuery({
    name: 'rankName',
    required: false,
    description: 'Filter by rank name',
    example: 'Gold',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Pagination - page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Pagination - number of results per page',
    example: 10,
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    description: 'Sort by field (comma-separated). Ex: name_en,-createdAt',
    example: '-createdAt',
  })
  async findAll(@Query() query: any) {
    // Parse query in case it's nested like filters[age]=20
    const parsedQuery = qs.parse(query);
    return await this.athleteService.findAll(parsedQuery);
  }


  @Get('categories-count')
  async calcCategoriesCount(@Query() query: any) {
    return await this.athleteService.getCategoryCounts(qs.parse(query));
  }

  @Get('/:id')
  async findOne(@Param('id') athleteId: string) {
    return await this.athleteService.findOne(athleteId);
  }

  @Delete('/:id')
  @ApiOperation({
    summary: 'Delete athlete',
    description: 'Permanently delete an athlete and all associated data',
  })
  @ApiResponse({
    status: 200,
    schema: {
      example: { deleted: true },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Athlete not found',
  })
  async remove(@Param('id') id: string) {
    return await this.athleteService.remove(id);
  }
}
