import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { RankService } from './rank.service';
import { CreateRankDto } from './dto/create-rank.dto';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';

@Controller('ranks')
export class RankController {
  constructor(private readonly RankService: RankService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/ranks'))
  async create(
    @Body() createRankDto: CreateRankDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createRankDto, files);
    return this.RankService.create(createRankDto);
  }

  @Get()
  async findAll() {
    return this.RankService.findAll();
  }
}
