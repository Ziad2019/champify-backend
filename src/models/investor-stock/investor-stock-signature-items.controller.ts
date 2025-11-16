import { Controller, Get, Param, Put, Body, Delete } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InvestorStockService } from './investor-stock.service';
import { UpdateInvestorStocksDto } from './dto/update-investor-stock.dto';

@ApiTags('Investor Stock')
@Controller('investor-stock-signature-items')
export class InvestorStockSignatureItemsController {
  constructor(private readonly investorStockService: InvestorStockService) {}

  @Get('investor/:investorId/buying')
  async findAllBuying(@Param('investorId') investorId: string) {
    const stocks = await this.investorStockService.findAllGroupedByAthlete(
      { investor: investorId, stockType: 'buying' },
      null,
      'SignatureItems',
    );

    return {
      length: stocks.length,
      stocks,
    };
  }

  @Get('investor/:investorId/selling')
  async findAllSelling(@Param('investorId') investorId: string) {
    const stocks = await this.investorStockService.findAllGroupedByAthlete(
      { investor: investorId, stockType: 'selling' },
      null,
      'SignatureItems',
    );

    return {
      length: stocks.length,
      stocks,
    };
  }

  @Put(':id')
  async sell(
    @Param('id') id: string,
    @Body() updateDto: UpdateInvestorStocksDto,
  ) {
    return this.investorStockService.sellInvestorStocks(id, updateDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.investorStockService.findById(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.investorStockService.removeSellingStock(id);
  }
  @Get('investor/:investorId/item/:itemId/history')
  async getItemStockHistory(
    @Param('investorId') investorId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.investorStockService.getStockHistory(
      investorId,
      itemId,
      'SignatureItems',
    );
  }
}
