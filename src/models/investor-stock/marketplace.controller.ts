import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { InvestorStockService } from './investor-stock.service';
import { CreateInvestorStockDto } from './dto/create-investor-stock.dto';

@Controller('marketplace')
export class MarketplaceController {
    constructor(private readonly investorStockService: InvestorStockService) { }

    @Post('purchase') 
    async purchaseStocks(@Body() createInvestorStockDto: CreateInvestorStockDto) {
        return await this.investorStockService.create(createInvestorStockDto);
    }
    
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
