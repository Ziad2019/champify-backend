import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SignatureItemsService } from './signature-items.service';
import { CreateSignatureItemDto } from './dtos/create-signature-item.dto';
import { UpdateSignatureItemDto } from './dtos/update-signature-item.dto';

@ApiTags('Signature Items')
@Controller('signature-items')
export class SignatureItemsController {
  constructor(private readonly service: SignatureItemsService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Post()
  create(@Body() dto: CreateSignatureItemDto) {
    return this.service.handleAthleteItems([dto], dto.athlete);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSignatureItemDto) {
    return this.service.updateOne(id, { $set: dto as any });
  }

  @Get()
  findAll(@Query() query: any) {
    return this.service.findAll(query);
  }
}
