import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Item } from './item.schema';
import { CreateItemDto } from './dtos/create-item.dto';
import { AthleteService } from '../athlete/athlete.service';

@Injectable()
export class ItemService {
  constructor(
    @InjectModel(Item.name) private itemModel: Model<Item>,
    private readonly athleteService: AthleteService,
  ) {}

  async create(createItemDto: CreateItemDto): Promise<Item> {
    await this.athleteService.findOne(createItemDto.athlete);
    return await this.itemModel.create(createItemDto);
  }

  async findByAthlete(athleteId: string): Promise<Item[]> {
    return await this.itemModel.find({ athlete: athleteId });
  }
}
