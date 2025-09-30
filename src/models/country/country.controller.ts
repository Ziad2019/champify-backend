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
import { CountryService } from './country.service';
import { CreateCountryDto } from './dto/create-country.dto';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { UpdateCountryDto } from './dto/update-country.dto';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Countries')
@Controller('countries')
export class CountryController {
  constructor(private readonly countryService: CountryService) {}

  @Post()
  @ApiOperation({ summary: 'Create country (multipart with flag)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string', example: 'Saudi Arabia' },
        name_ar: { type: 'string', example: 'السعودية' },
        flag: { type: 'string', format: 'binary' },
      },
      required: ['name_en', 'name_ar'],
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/countries'))
  async create(
    @Body() createCountryDto: CreateCountryDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createCountryDto, files);
    return this.countryService.create(createCountryDto);
  }

  @Get()
  @ApiOperation({ summary: 'List countries (paginated)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sort', required: false, type: String })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        docs: [
          {
            _id: '66f3b8c9e2d5f6a1b2c3d4abc',
            name_en: 'Saudi Arabia',
            name_ar: 'السعودية',
            flag: 'https://api.example.com/uploads/countries/flag.svg',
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
    return this.countryService.findAll(query);
  }

  @Get('all')
  @ApiOperation({ summary: 'List all countries (unpaginated)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: [
        {
          _id: '66f3b8c9e2d5f6a1b2c3d4abc',
          name_en: 'Saudi Arabia',
          name_ar: 'السعودية',
          flag: 'https://api.example.com/uploads/countries/flag.svg',
        },
      ],
    },
  })
  async findAllRaw() {
    return this.countryService.findAllRaw();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.countryService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update country (multipart supported)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name_en: { type: 'string', example: 'Saudi Arabia' },
        name_ar: { type: 'string', example: 'السعودية' },
        flag: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(createGenericFilesInterceptor('./uploads/countries'))
  async update(
    @Param('id') id: string,
    @Body() updateCountryDto: UpdateCountryDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(updateCountryDto, files);
    return this.countryService.update(id, updateCountryDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.countryService.remove(id);
  }
}
