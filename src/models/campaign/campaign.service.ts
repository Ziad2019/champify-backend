import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Campaign } from './campaign.schema';
import { CreateCampaignDto } from './dtos/create-campaign.dto';
import { AthleteService } from '../athlete/athlete.service';

@Injectable()
export class CampaignService {
  constructor(
    @InjectModel(Campaign.name) private campaignModel: Model<Campaign>,
    private readonly athleteService: AthleteService,
  ) {}

  async create(createCampaignDto: CreateCampaignDto): Promise<Campaign> {
    await this.athleteService.findOne(createCampaignDto.athlete);
    return await this.campaignModel.create(createCampaignDto);
  }

  async findByAthlete(athleteId: string): Promise<Campaign[]> {
    return await this.campaignModel.find({ athlete: athleteId });
  }
}
