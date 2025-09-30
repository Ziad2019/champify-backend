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
        'ranks[0][rank_id]': { type: 'string', example: '66f3b8c9e2d5f6a1b2c3d4e5' },
        'ranks[0][value]': { type: 'number', example: 1 },
        'ranks[1][rank_id]': { type: 'string', example: '66f3b8c9e2d5f6a1b2c3d4e6' },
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
    return this.sportService.update(id, updateSportDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete sport' })
  async remove(@Param('id') id: string) {
    return this.sportService.remove(id);
  }
}
