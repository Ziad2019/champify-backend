import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({
  timestamps: true,
  collection: 'sport-ranks',
  toJSON: { virtuals: true },
})
export class SportRanks extends Document {
  @Prop({ required: true, i18n: true })
  name_en: string;

  @Prop({ required: true, i18n: true })
  name_ar: string;
}

export const SportRanksSchema = SchemaFactory.createForClass(SportRanks);
SportRanksSchema.plugin(mongoosePaginate as any);
