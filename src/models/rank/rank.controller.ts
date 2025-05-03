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
import { RankService } from './rank.service';
import { CreateRankDto } from './dto/create-rank.dto';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';
import { UpdateRankDto } from './dto/update-rank.dto';

@Controller('ranks')
export class RankController {
  constructor(private readonly rankService: RankService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/ranks'))
  async create(
    @Body() createRankDto: CreateRankDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createRankDto, files);
    return this.rankService.create(createRankDto);
  }

  @Get()
  async findAll() {
    return this.rankService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.rankService.findOne(id);
  }

  @Put(':id')
  @UseInterceptors(createGenericFilesInterceptor('./uploads/ranks'))
  async update(
    @Param('id') id: string,
    @Body() updateRankDto: UpdateRankDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(updateRankDto, files);
    return this.rankService.update(id, updateRankDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.rankService.remove(id);
  }
}
