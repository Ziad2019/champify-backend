import { Controller, Get, Param, Put, Body, Delete, Query } from '@nestjs/common';
import { InvestorStockService } from './investor-stock.service';
import { UpdateInvestorStocksDto } from './dto/update-investor-stock.dto';

@Controller('investor-stock-athletes')
export class InvestorStockAthleteController {
    constructor(private readonly investorStockService: InvestorStockService) { }

    @Get('investor/:investorId/buying')
    async findAllBuying(@Param('investorId') investorId: string) {
        const stocks = await this.investorStockService.findAll(
            { investor: investorId, stockType: 'buying' },
            null,
            'Athlete',
        );

        return {
            length: stocks.length,
            stocks,
        };
    }

    @Get('investor/:investorId/selling')
    async findAllSelling(@Param('investorId') investorId: string) {
        const stocks = await this.investorStockService.findAll(
            { investor: investorId, stockType: 'selling' },
            null,
            'Athlete',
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
    
    @Get('investor/:investorId/athlete/:athleteId/history')
    async getAthleteStockHistory(
        @Param('investorId') investorId: string,
        @Param('athleteId') athleteId: string,
    ) {
        return this.investorStockService.getStockHistory(investorId, athleteId, 'Athlete');
    }

}
