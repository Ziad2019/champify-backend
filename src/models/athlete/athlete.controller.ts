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
import * as qs from 'qs';
import { AthleteService } from './athlete.service';
import { createGenericFilesInterceptor } from '../../shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateAthleteDto } from './dtos/update-athlete.dto';
import { CreateAthleteDto } from './dtos/create-athlete.dto';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';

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

        'general_info[club_name_en]': {
          type: 'string',
          example: 'Belgrade Club',
        },
        'general_info[club_name_ar]': {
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
        'sport[ranks][1][id]': {
          type: 'string',
          example: '68d7464a5ef48fc51662b42a',
        },
        'sport[ranks][1][value]': { type: 'number', example: 2000 },

        'sponsors[0]': { type: 'string', example: '68d5d5a5500738bda7803e57' },

        'social_media_followers[0][social_media_id]': {
          type: 'string',
          example: '68d5e0aad11b8b041b937533',
        },
        'social_media_followers[0][count]': {
          type: 'number',
          example: 12000000,
        },

        'titles_history[0][title_id]': {
          type: 'string',
          example: '68d5ef95b6e1c59fdb1fbedf',
        },
        'titles_history[0][count]': { type: 'number', example: 10 },

        'live_campaign[0][video]': {
          type: 'string',
          example:
            'https://cdn.example.com/videos/novak-campaign.mp4',
        },
        'live_campaign[0][fund_goal]': { type: 'number', example: 1000000 },
        'live_campaign[0][investors_count]': { type: 'number', example: 3500 },
        'live_campaign[0][cards_count]': { type: 'number', example: 12000 },
        'live_campaign[0][campaign_goal]': { type: 'number', example: 5000000 },
        'signature_items[0]': {
          type: 'string',
          example: '66f0e5c2c3a2f9b1d4a00070',
          description: 'Optional: pass existing item id',
        },
        'signature_items[0][name]': {
          type: 'string',
          example: 'Signed Jersey',
          description: 'Create new item: name',
        },
        'signature_items[0][price]': {
          type: 'number',
          example: 250,
          description: 'Create new item: price',
        },
        'signature_items[0][photo]': {
          type: 'string',
          format: 'binary',
          description: 'Create new item: photo file',
        },
        'signature_items[0][availableQuantity]': {
          type: 'number',
          example: 50,
          description: 'Create new item: stock quantity',
        },
        'signature_items[0][bio]': {
          type: 'string',
          example: 'Limited edition jersey',
          description: 'Create new item: description',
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
    console.log('=== BEFORE FILE PROCESSING ===');
    console.log(
      'Raw DTO before processing:',
      JSON.stringify(createAthleteDto, null, 2),
    );
    console.log('Number of uploaded files:', files?.length || 0);
    console.log(
      'Uploaded files details:',
      files?.map((f) => ({
        fieldname: f.fieldname,
        filename: f.filename,
        destination: f.destination,
        originalname: f.originalname,
        size: f.size,
      })),
    );

    // Process files BEFORE any JSON parsing
    processUploadedFiles(createAthleteDto, files);

    console.log('=== AFTER FILE PROCESSING ===');

    console.log(
      'DTO after file processing:',
      JSON.stringify(createAthleteDto, null, 2),
    );

    try {
      return this.athleteService.create(createAthleteDto);
    } catch (err) {
      // Debug log for investigation
      // Note: Avoid logging large buffers; files have been processed to paths by now
      // eslint-disable-next-line no-console
      console.error('Create athlete failed:', {
        errorName: (err as any)?.name,
        message: (err as any)?.message,
        stack: (err as any)?.stack,
      });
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
  async findAll(@Query() query: any) {
    return await this.athleteService.findAll(qs.parse(query));
  }

  @Get('categories-count')
  async calcCategoriesCount(@Query() query: any) {
    return await this.athleteService.getCategoryCounts(qs.parse(query));
  }

  @Get('/:id')
  async findOne(@Param('id') athleteId: string) {
    return await this.athleteService.findOne(athleteId);
  }
}
