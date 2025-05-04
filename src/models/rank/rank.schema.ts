import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Rank extends Document {
  @Prop()
  name: string;

  @Prop()
  logo: string;

  @Prop()
  color: string;
}

export const RankSchema = SchemaFactory.createForClass(Rank);
const setRankLogo = (doc: Rank) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.logo) {
    doc.logo = addBaseUrl(doc.logo);
  }
};

// Add the hooks for image URLs
RankSchema.post<Rank>('init', setRankLogo);
RankSchema.post<Rank>('save', setRankLogo);
