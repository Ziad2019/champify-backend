import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, UpdateQuery } from 'mongoose';
import { SignatureItems } from './signature-items.schema';

@Injectable()
export class SignatureItemsService {
  constructor(
    @InjectModel(SignatureItems.name)
    private readonly signatureItemsModel: Model<SignatureItems>,
  ) {}

  async findById(id: string, options?: { select?: any }) {
    const query: any = this.signatureItemsModel.findById(id);
    if (options?.select) query.select(options.select);
    const doc = await query.lean();
    if (!doc) throw new NotFoundException('Signature item not found');
    return doc as any;
  }

  async handleAthleteItems(items: any[], athleteId: string) {
    const payloads = items.map((it) => ({
      athlete: athleteId,
      name: it?.name ?? it?.name_en ?? 'Unnamed',
      price: Number(it?.price ?? 0),
      photo: it?.photo ?? it?.image ?? null,
      availableQuantity: Number(it?.availableQuantity ?? it?.quantity ?? 0),
      bio: it?.bio ?? null,
    }));
    const created = await this.signatureItemsModel.insertMany(payloads);
    return created;
  }

  async updateOne(id: string, update: UpdateQuery<SignatureItems>) {
    return this.signatureItemsModel.findByIdAndUpdate(id, update, { new: true });
  }

  async findAll(query: any) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';

    const result: any = await (this.signatureItemsModel as any).paginate(
      {},
      { page, limit, sort, lean: false },
    );
    return result;
  }
}



