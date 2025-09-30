import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true, collection: 'ranks' })
export class Rank extends Document {
  @Prop()
  name_en: string;

  @Prop()
  name_ar: string;

  @Prop()
  logo: string;

  @Prop()
  color: string;

  @Prop()
  image: string;
}

export const RankSchema = SchemaFactory.createForClass(Rank);
const setRankLogo = (doc: Rank) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.logo) {
    doc.logo = addBaseUrl(doc.logo);
  }
  if (doc.image) {
    doc.image = addBaseUrl(doc.image);
  }
};

// Add the hooks for image URLs
RankSchema.post<Rank>('init', setRankLogo);
RankSchema.post<Rank>('save', setRankLogo);

// Enable pagination
RankSchema.plugin(mongoosePaginate as any);
