import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  Param,
  UploadedFiles,
} from '@nestjs/common';
import { ItemService } from './item.service';
import { CreateItemDto } from './dtos/create-item.dto';
import { ApiTags } from '@nestjs/swagger';
import { createGenericFilesInterceptor } from 'src/shared/interceptors/file.interceptor';
import { processUploadedFiles } from 'src/shared/utils/process-files';

@ApiTags('Items')
@Controller('items')
export class ItemController {
  constructor(private readonly itemService: ItemService) {}

  @Post()
  @UseInterceptors(createGenericFilesInterceptor('./uploads/athletes'))
  async create(
    @Body() createItemDto: CreateItemDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    processUploadedFiles(createItemDto, files);
    return this.itemService.create(createItemDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.itemService.findById(id);
  }

  @Get('athlete/:athleteId')
  async findByAthlete(@Param('athleteId') athleteId: string) {
    return this.itemService.findByAthlete(athleteId);
  }
}
