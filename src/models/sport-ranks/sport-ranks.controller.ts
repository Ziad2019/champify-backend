import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Delete,
  Param,
  Put,
} from '@nestjs/common';
import { SportRanksService } from './sport-ranks.service';
import { CreateSportRanksDto } from './dto/sport-ranks.dto';
import { UpdateSportRanksDto } from './dto/update-sport-ranks.dto';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Sport Ranks')
@Controller('sport-ranks')
export class SportRanksController {
  constructor(private readonly sportRanksService: SportRanksService) {}

  @Post()
  @ApiOperation({ summary: 'Create rank label' })
  @ApiConsumes('application/json')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string', example: 'Junior' },
        name_ar: { type: 'string', example: 'ناشئين' },
      },
      required: ['name_en', 'name_ar'],
    },
  })
  async create(@Body() dto: CreateSportRanksDto) {
    return this.sportRanksService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List rank labels (paginated)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sort', required: false, type: String })
  @ApiBody({
    schema: {
      example: {
        docs: [
          {
            _id: '66f3b8c9e2d5f6a1b2c3d4e5',
            name_en: 'Junior',
            name_ar: 'ناشئين',
            createdAt: '2025-09-21T12:00:00.000Z',
            updatedAt: '2025-09-21T12:00:00.000Z',
          },
        ],
        totalDocs: 1,
        limit: 10,
        page: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
        pagingCounter: 1,
        nextPage: null,
        prevPage: null,
      },
    },
  })
  async findAll(@Query() query: any) {
    return this.sportRanksService.findAll(query);
  }

  @Get('all')
  @ApiOperation({ summary: 'List all sport ranks (unpaginated)' })
  @ApiBody({
    schema: {
      example: [
        {
          _id: '66f3b8c9e2d5f6a1b2c3d4e5',
          name_en: 'Junior',
          name_ar: 'ناشئين',
        },
      ],
    },
  })
  async findAllRaw() {
    return this.sportRanksService.findAllRaw();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.sportRanksService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update rank label' })
  @ApiConsumes('application/json')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string', example: 'Senior' },
        name_ar: { type: 'string', example: 'محترفين' },
      },
    },
  })
  async update(@Param('id') id: string, @Body() dto: UpdateSportRanksDto) {
    return this.sportRanksService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.sportRanksService.remove(id);
  }
}
