import { Controller, Get, Body, Param, Put } from '@nestjs/common';
import { StockService } from './stock.service';
import { ApiTags } from '@nestjs/swagger';
import { UpdateStockDto } from './dto/update-stock.dto';

@ApiTags('Stocks')
@Controller('stocks')
export class StockController {
  constructor(private readonly StockService: StockService) {}

  @Get('athlete/:athleteId')
  findOne(@Param('athleteId') athleteId: string) {
    return this.StockService.findByAthlete(athleteId);
  }

  @Put('athlete/:athleteId')
  async updateOne(
    @Param('athleteId') athleteId: string,
    @Body() updateStockDto: UpdateStockDto,
  ) {
    return await this.StockService.updateOne(athleteId, updateStockDto);
  }
}
