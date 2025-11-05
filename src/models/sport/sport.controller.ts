import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  UploadedFiles,
  Delete,
  Param,
  Put,
  Query,
} from '@nestjs/common';
import { SportService } from './sport.service';
import { CreateSportDto } from './dto/create-sport.dto';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateSportDto } from './dto/update-sport.dto';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Sports')
@Controller('sports')
export class SportController {
  constructor(private readonly sportService: SportService) {}

  @Post()
  @ApiOperation({ summary: 'Create sport (multipart with logo, select rank)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string' },
        name_ar: { type: 'string' },
        logo: { type: 'string', format: 'binary' },
        'ranks[0][rank_id]': {
          type: 'string',
          example: '66f3b8c9e2d5f6a1b2c3d4e5',
        },
        'ranks[0][value]': { type: 'number', example: 1 },
        'ranks[1][rank_id]': {
          type: 'string',
          example: '66f3b8c9e2d5f6a1b2c3d4e6',
        },
        'ranks[1][value]': { type: 'number', example: 2000 },
      },
      required: ['name_en', 'name_ar', 'logo'],
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/sports'))
  async create(
    @Body() createSportDto: CreateSportDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createSportDto, files);
    const titlesCollected: any[] = [];
    Object.keys(createSportDto as any).forEach((key) => {
      const m = key.match(/^titles\[(\d+)\]$/);
      if (m) {
        const idx = Number(m[1]);
        (titlesCollected as any)[idx] = (createSportDto as any)[key];
        delete (createSportDto as any)[key];
      }
    });
    if ((createSportDto as any)['titles[]']) {
      const raw = (createSportDto as any)['titles[]'];
      if (Array.isArray(raw)) titlesCollected.push(...raw);
      else titlesCollected.push(raw);
      delete (createSportDto as any)['titles[]'];
    }
    if (titlesCollected.length)
      (createSportDto as any).titles = titlesCollected
        .filter(Boolean)
        .map(String);
    return this.sportService.create(createSportDto);
  }

  @Get()
  @ApiOperation({ summary: 'List sports (paginated)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sort', required: false, type: String })
  async findAll(@Query() query: any) {
    return this.sportService.findAll(query);
  }

  @Get('all')
  @ApiOperation({ summary: 'List all sports (unpaginated)' })
  async findAllRaw() {
    return this.sportService.findAllRaw();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get sport by id' })
  async findOne(@Param('id') id: string) {
    return this.sportService.findOne(id);
  }

  @Get(':id/ranks')
  @ApiOperation({ summary: 'Get ranks for a specific sport (paginated)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getRanksForSport(@Param('id') sportId: string, @Query() query: any) {
    return this.sportService.getRanksForSportPaginated(sportId, query);
  }

  @Get(':id/titles')
  @ApiOperation({ summary: 'Get titles for a specific sport' })
  async getTitlesForSport(@Param('id') sportId: string) {
    return this.sportService.getTitlesForSport(sportId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update sport (multipart supported)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(createGenericFilesInterceptor('./uploads/sports'))
  async update(
    @Param('id') id: string,
    @Body() updateSportDto: UpdateSportDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    console.log(files);
    processUploadedFiles(updateSportDto, files);
    const titlesCollected: any[] = [];
    Object.keys(updateSportDto as any).forEach((key) => {
      const m = key.match(/^titles\[(\d+)\]$/);
      if (m) {
        const idx = Number(m[1]);
        (titlesCollected as any)[idx] = (updateSportDto as any)[key];
        delete (updateSportDto as any)[key];
      }
    });
    if ((updateSportDto as any)['titles[]']) {
      const raw = (updateSportDto as any)['titles[]'];
      if (Array.isArray(raw)) titlesCollected.push(...raw);
      else titlesCollected.push(raw);
      delete (updateSportDto as any)['titles[]'];
    }
    if (titlesCollected.length)
      (updateSportDto as any).titles = titlesCollected
        .filter(Boolean)
        .map(String);
    return this.sportService.update(id, updateSportDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete sport' })
  async remove(@Param('id') id: string) {
    return this.sportService.remove(id);
  }
}
