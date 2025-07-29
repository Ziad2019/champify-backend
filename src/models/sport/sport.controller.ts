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
import { SportService } from './sport.service';
import { CreateSportDto } from './dto/create-sport.dto';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateSportDto } from './dto/update-sport.dto';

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

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.sportService.findOne(id);
  }

  @Put(':id')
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
  async remove(@Param('id') id: string) {
    return this.sportService.remove(id);
  }
}
