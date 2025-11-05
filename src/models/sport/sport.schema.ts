import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true })
export class Sport extends Document {
  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'SportRanks' }])
  ranks: MongooseSchema.Types.ObjectId[];

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'Title' }])
  titles: MongooseSchema.Types.ObjectId[];

  @Prop({ type: Object, required: true, i18n: true })
  name_en: string;

  @Prop({ type: Object, required: true, i18n: true })
  name_ar: string;

  @Prop({ required: true })
  logo: string;
}

export const SportSchema = SchemaFactory.createForClass(Sport);
const setSportLogo = (doc: Sport) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.logo) {
    doc.logo = addBaseUrl(doc.logo);
  }
};

// Add the hooks for image URLs
SportSchema.post<Sport>('init', setSportLogo);
SportSchema.post<Sport>('save', setSportLogo);

// Enable pagination
SportSchema.plugin(mongoosePaginate as any);
