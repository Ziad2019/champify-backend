import { Controller, Get, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('new-athletes')
  @ApiQuery({ name: 'month', required: true, type: Number })
  @ApiQuery({ name: 'year', required: true, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getNewAthletes(
    @Query('month') month: number,
    @Query('year') year: number,
    @Query() query: any,
  ) {
    return this.service.getNewAthletes(month, year, query);
  }

  @Get('new-investors')
  @ApiQuery({ name: 'month', required: true, type: Number })
  @ApiQuery({ name: 'year', required: true, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getNewInvestors(
    @Query('month') month: number,
    @Query('year') year: number,
    @Query() query: any,
  ) {
    return this.service.getNewInvestors(month, year, query);
  }

  @Get('money-raised')
  getMoneyRaised() {
    return this.service.getMoneyRaised();
  }

  @Get('top-investors')
  getTopInvestors() {
    return this.service.getTopInvestors();
  }

  @Get('athlete-tree')
  getAthleteTree() {
    return this.service.getAthleteTree();
  }

  @Get('signature-items-stats')
  getSignatureItemsStats() {
    return this.service.getSignatureItemsStats();
  }

  @Get('campaign-info')
  getCampaignInfo() {
    return this.service.getCampaignInfo();
  }

  @Get('top-performers')
  getTopPerformers() {
    return this.service.getTopPerformers();
  }

  @Get('overview')
  getOverview() {
    return this.service.getOverview();
  }
}



