import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { CountryService } from './country.service';
import { CreateCountryDto } from './dto/create-country.dto';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';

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
}
