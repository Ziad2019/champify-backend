import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { BankService } from './bank.service';
import { CreateBankDto } from './dtos/create-bank.dto';

@Controller('banks')
export class BankController {
  constructor(private readonly bankService: BankService) {}

  @Post()
  async create(@Body() createBankDto: CreateBankDto) {
    return this.bankService.create(createBankDto);
  }

  @Get(':athleteId')
  async findByAthlete(@Param('athleteId') athleteId: string) {
    return this.bankService.findByAthlete(athleteId);
  }
}
