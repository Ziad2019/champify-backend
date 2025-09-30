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
import { SponsorService } from './sponsor.service';
import { CreateSponsorDto } from './dto/create-sponsor.dto';
import { UpdateSponsorDto } from './dto/update-sponsor.dto';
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

@ApiTags('Sponsors')
@Controller('sponsors')
export class SponsorController {
  constructor(private readonly sponsorService: SponsorService) {}

  @Post()
  @ApiOperation({ summary: 'Create sponsor (multipart with logo)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string', example: 'ACME Corp' },
        name_ar: { type: 'string', example: 'شركة اكمي' },
        logo: { type: 'string', format: 'binary' },
      },
      required: ['name_en', 'name_ar', 'logo'],
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/sponsors'))
  async create(
    @Body() dto: CreateSponsorDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(dto, files);
    return this.sponsorService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List sponsors (paginated)' })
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
            name_en: 'ACME Corp',
            name_ar: 'شركة اكمي',
            logo: 'https://api.example.com/uploads/sponsors/acme.svg',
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
    return this.sponsorService.findAll(query);
  }

  @Get('all')
  @ApiOperation({ summary: 'List all sponsors (unpaginated)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: [
        {
          _id: '66f3b8c9e2d5f6a1b2c3d4e5',
          name_en: 'ACME Corp',
          name_ar: 'شركة اكمي',
          logo: 'https://api.example.com/uploads/sponsors/acme.svg',
        },
      ],
    },
  })
  async findAllRaw() {
    return this.sponsorService.findAllRaw();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.sponsorService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update sponsor (multipart supported)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string', example: 'ACME Corp' },
        name_ar: { type: 'string', example: 'شركة اكمي' },
        logo: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/sponsors'))
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateSponsorDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(dto, files);
    return this.sponsorService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.sponsorService.remove(id);
  }
}
