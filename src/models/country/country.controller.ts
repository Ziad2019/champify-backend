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
} from '@nestjs/common';
import { CountryService } from './country.service';
import { CreateCountryDto } from './dto/create-country.dto';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { UpdateCountryDto } from './dto/update-country.dto';

@Controller('countries')
export class CountryController {
  constructor(private readonly countryService: CountryService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/countries'))
  async create(
    @Body() createCountryDto: CreateCountryDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createCountryDto, files);
    return this.countryService.create(createCountryDto);
  }

  @Get()
  async findAll() {
    return this.countryService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.countryService.findOne(id);
  }

  @Put(':id')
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
