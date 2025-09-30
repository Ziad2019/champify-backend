import {
  BadRequestException,
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  UploadedFiles,
  Query,
  Delete,
  Param,
  Put,
} from '@nestjs/common';
import { RanksService } from './rank.service';
import { CreateRankDto } from 'src/models/ranks/dto/create-rank.dto';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateRankDto } from 'src/models/ranks/dto/update-rank.dto';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Ranks')
@Controller('ranks')
export class RankController {
  constructor(private readonly rankService: RanksService) {}

  @Post()
  @ApiOperation({ summary: 'Create league (multipart with logo/image)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Premier League' },
        logo: { type: 'string', format: 'binary' },
        image: { type: 'string', format: 'binary' },
        color: { type: 'string', example: '#FFD700' },
      },
      required: ['name_en', 'name_ar'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'League created',
    schema: {
      example: {
        _id: '66f3b8c9e2d5f6a1b2c3d4e5',
        name: 'Premier League',
        logo: 'https://api.example.com/uploads/ranks/premier.svg',
        image: 'https://api.example.com/uploads/ranks/premier-cover.png',
        color: '#FFD700',
        createdAt: '2025-09-21T12:00:00.000Z',
        updatedAt: '2025-09-21T12:00:00.000Z',
      },
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/ranks'))
  async create(
    @Body() createRankDto: CreateRankDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createRankDto, files);
    if (!createRankDto.image) {
      throw new BadRequestException('image is required');
    }
    return this.rankService.create(createRankDto);
  }

  @Get()
  @ApiOperation({ summary: 'List ranks (paginated)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sort', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Paginated ranks',
    schema: {
      example: {
        docs: [
          {
            _id: '66f3b8c9e2d5f6a1b2c3d4e5',
            name: 'Premier League',
            logo: 'https://api.example.com/uploads/ranks/premier.svg',
            image: 'https://api.example.com/uploads/ranks/premier-cover.png',
            color: '#FFD700',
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
    return this.rankService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get league by id' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        _id: '66f3b8c9e2d5f6a1b2c3d4e5',
        name: 'Premier League',
        logo: 'https://api.example.com/uploads/ranks/premier.svg',
        image: 'https://api.example.com/uploads/ranks/premier-cover.png',
        color: '#FFD700',
        createdAt: '2025-09-21T12:00:00.000Z',
        updatedAt: '2025-09-21T12:00:00.000Z',
      },
    },
  })
  async findOne(@Param('id') id: string) {
    return this.rankService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update league (multipart supported)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Premier League' },
        logo: { type: 'string', format: 'binary' },
        image: { type: 'string', format: 'binary' },
        color: { type: 'string', example: '#FFD700' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Updated league',
    schema: {
      example: {
        _id: '66f3b8c9e2d5f6a1b2c3d4e5',
        name: 'Premier League',
        logo: 'https://api.example.com/uploads/ranks/premier.svg',
        image: 'https://api.example.com/uploads/ranks/premier-cover.png',
        color: '#FFD700',
        createdAt: '2025-09-21T12:00:00.000Z',
        updatedAt: '2025-09-21T12:30:00.000Z',
      },
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/ranks'))
  async update(
    @Param('id') id: string,
    @Body() updateRankDto: UpdateRankDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(updateRankDto, files);
    if (updateRankDto && 'image' in updateRankDto && !updateRankDto.image) {
      throw new BadRequestException('image is required');
    }
    return this.rankService.update(id, updateRankDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete league' })
  @ApiResponse({ status: 200, schema: { example: { deleted: true } } })
  async remove(@Param('id') id: string) {
    return this.rankService.remove(id);
  }
}
