import { Controller, Get, Query } from '@nestjs/common';
import { InvestorStockService } from './investor-stock.service';

@Controller('marketplace')
export class MarketplaceController {
    constructor(private readonly investorStockService: InvestorStockService) { }

    @Get()
    async findAllSellingStocks(@Query('sport') sportId: string) {
        const [athletes, items] = await Promise.all([
            this.investorStockService.findAll({ stockType: 'selling' }, sportId, 'Athlete'),
            this.investorStockService.findAll({ stockType: 'selling' }, null, 'Item'),
        ]);

        return {
            length: athletes.length + items.length,
            stocks: {
                athletes: athletes,
                items: items,
            },
        };
    }

    @Get('/athletes')
    async findAllAthleteStocks(@Query('sport') sportId: string) {
        const athleteStocks = await this.investorStockService.findAll(
            { stockType: 'selling' },
            sportId,
            'Athlete'
        );

        return {
            length: athleteStocks.length,
            stocks: athleteStocks,
        };
    }

    @Get('/items')
    async findAllItemStocks() {
        const itemStocks = await this.investorStockService.findAll(
            { stockType: 'selling' },
            null,
            'Item'
        );

        return {
            length: itemStocks.length,
            stocks: itemStocks,
        };
    }
}
