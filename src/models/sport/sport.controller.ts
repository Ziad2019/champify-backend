import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { SportService } from './sport.service';
import { CreateSportDto } from './dto/create-sport.dto';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';

@Controller('sports')
export class SportController {
  constructor(private readonly sportService: SportService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/sports'))
  async create(
    @Body() createSportDto: CreateSportDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createSportDto, files);
    return this.sportService.create(createSportDto);
  }

  @Get()
  async findAll() {
    return this.sportService.findAll();
  }
}
