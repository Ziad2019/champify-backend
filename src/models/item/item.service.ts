import { Injectable, NotFoundException } from '@nestjs/common';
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

  async findById(id: string, options?: { select?: any }) {
    let query = this.itemModel
      .findById(id)
      .populate({ path: 'athlete', select: 'name_en name_ar' });

    if (options?.select) {
      query = query.select(options.select);
    }

    const item = await query.lean();
    if (!item) throw new NotFoundException('No item exist with this id...');
    return item;
  }

  async handleAthleteItems(items: any, athleteId: string) {
    if (!items) return []; // Handle undefined/null

    // Convert single item to array if needed
    const itemsArray = Array.isArray(items) ? items : [items];

    const createdItems = itemsArray.map((item) =>
      this.create({ ...item, athlete: athleteId }),
    );

    return Promise.all(createdItems);
  }
  async updateOne(id: string, update: any) {
    return this.itemModel.findByIdAndUpdate(id, update);
  }
}
