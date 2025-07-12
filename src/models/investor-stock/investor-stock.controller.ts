import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
} from '@nestjs/common';
import { InvestorStockService } from './investor-stock.service';
import { CreateInvestorStockDto } from './dto/create-investor-stock.dto';
import { UpdateInvestorStocksDto } from './dto/update-investor-stock.dto';
import { CartService } from '../cart/cart.service';

@Controller('investor-stocks')
export class InvestorStockController {
  constructor(
    private readonly investorStockService: InvestorStockService,
    private readonly cartService: CartService,
  ) { }

  @Post()
  async create(@Body() createInvestorStockDto: CreateInvestorStockDto) {
    return await this.investorStockService.create(createInvestorStockDto);
  }

  @Get('investor/:investorId/buying')
  async findAllBuyingForInvestor(@Param('investorId') investor: string) {
    const stocks = await this.investorStockService.findAll({
      investor,
      stockType: 'buying',
    });

    return {
      length: stocks.length,
      stocks,
    };
  }

  @Get('investor/:investorId/selling')
  async findAllSellingForInvestor(@Param('investorId') investor: string) {
    const stocks = await this.investorStockService.findAll({
      investor,
      stockType: 'selling',
    });

    return {
      length: stocks.length,
      stocks,
    };
    
  }
  @Put(':id')
  async sellInvestorStocks(
    @Param('id') id: string,
    @Body() updateInvestorStocksDto: UpdateInvestorStocksDto,
  ) {
    return await this.investorStockService.sellInvestorStocks(
      id,
      updateInvestorStocksDto,
    );
  }
  
  @Get('/market-place')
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

@Get('/market-place/athletes')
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

@Get('/market-place/items')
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



  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.investorStockService.findById(id);
  }

  @Delete(':id')
  async removeSellingStock(@Param('id') id: string) {
    return await this.investorStockService.removeSellingStock(id);
  }
}
