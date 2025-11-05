import {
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
import { TitleService } from './title.service';
import { CreateTitleDto } from './dto/create-title.dto';
import { UpdateTitleDto } from './dto/update-title.dto';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Titles')
@Controller('titles')
export class TitleController {
  constructor(private readonly titleService: TitleService) {}

  @Post()
  @ApiOperation({ summary: 'Create title (multipart with logo)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string', example: 'Grand Slam' },
        name_ar: { type: 'string', example: 'جراند سلام' },
        logo: { type: 'string', format: 'binary' },
      },
      required: ['name_en', 'name_ar', 'logo'],
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/titles'))
  async create(
    @Body() dto: CreateTitleDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(dto, files);
    return this.titleService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List titles (paginated)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sort', required: false, type: String })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        docs: [
          {
            _id: '66f3b8c9e2d5f6a1b2c3d4e5',
            name_en: 'Grand Slam',
            name_ar: 'جراند سلام',
            logo: 'https://api.example.com/uploads/titles/gs.svg',
          },
        ],
        totalDocs: 1,
        limit: 10,
        page: 1,
        totalPages: 1,
      },
    },
  })
  async findAll(@Query() query: any) {
    return this.titleService.findAll(query);
  }

  @Get('all')
  @ApiOperation({ summary: 'List all titles (unpaginated)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: [
        {
          _id: '66f3b8c9e2d5f6a1b2c3d4e5',
          name_en: 'Grand Slam',
          name_ar: 'جراند سلام',
          logo: 'https://api.example.com/uploads/titles/gs.svg',
        },
      ],
    },
  })
  async findAllRaw() {
    return this.titleService.findAllRaw();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.titleService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update title (multipart supported)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string', example: 'Grand Slam' },
        name_ar: { type: 'string', example: 'جراند سلام' },
        logo: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/titles'))
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTitleDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(dto, files);
    return this.titleService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.titleService.remove(id);
  }
}






