import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Item } from './item.schema';
import { CreateItemDto } from './dtos/create-item.dto';

@Injectable()
export class ItemService {
  constructor(@InjectModel(Item.name) private itemModel: Model<Item>) {}

  async create(createItemDto: CreateItemDto): Promise<Item> {
    return await this.itemModel.create(createItemDto);
  }

  async findByAthlete(athleteId: string): Promise<Item[]> {
    return await this.itemModel.find({ athlete: athleteId });
  }

  async handleAthleteItems(items: any, athleteId: string) {
    const createdItems = [];
    for (const item of items) {
      createdItems.push(this.create({ ...item, athlete: athleteId }));
    }
    await Promise.all([...createdItems]);
  }
}
