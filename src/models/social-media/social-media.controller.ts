import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  HttpStatus,
  HttpCode,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { SocialMediaService } from './social-media.service';
import { CreateSocialMediaDto } from './dtos/create-social-media.dto';
import { UpdateSocialMediaDto } from './dtos/update-social-media.dto';
import { SocialMedia } from './social-media.schema';

@Controller('social-media')
export class SocialMediaController {
  constructor(private readonly socialMediaService: SocialMediaService) {}

  @Post()
  async create(@Body() createDto: CreateSocialMediaDto): Promise<SocialMedia> {
    return this.socialMediaService.create(createDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<SocialMedia> {
    return this.socialMediaService.findOne(id);
  }

  @Put(':id')
  @UsePipes(new ValidationPipe({ transform: true }))
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateSocialMediaDto,
  ): Promise<SocialMedia> {
    return this.socialMediaService.updateOne(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.socialMediaService.remove(id);
  }
}
