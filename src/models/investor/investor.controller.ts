import { Controller, Get, Post, Body, Param, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InvestorService } from './investor.service';
import { CreateInvestorDto } from './dto/create-investor.dto';
import { UpdateInvestorDto } from './dto/update-investor.dto';
import { Investor } from './investor.schema';

@ApiTags('Investors')
@Controller('investors')
export class InvestorController {
  constructor(private readonly investorService: InvestorService) {}

  @Post()
  create(@Body() createInvestorDto: CreateInvestorDto) {
    return this.investorService.create(createInvestorDto);
  }

  @Get()
  async findAll() {
    const investors = await this.investorService.findAll();
    return {
      length: investors.length,
      investors,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Investor> {
    return await this.investorService.findOne(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateInvestorDto: UpdateInvestorDto,
  ): Promise<Investor> {
    return await this.investorService.update(id, updateInvestorDto);
  }
}
