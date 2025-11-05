import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LiveCampaignController } from './live-campaigns.controller';
import { LiveCampaignService } from './live-campaigns.service';
import { LiveCampaign, LiveCampaignSchema } from './live-campaign.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LiveCampaign.name, schema: LiveCampaignSchema },
    ]),
  ],
  controllers: [LiveCampaignController],
  providers: [LiveCampaignService],
})
export class LiveCampaignModule {}
