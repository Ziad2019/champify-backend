import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true, collection: 'titles' })
export class Title extends Document {
  @Prop({ required: true })
  name_en: string;

  @Prop({ required: true })
  name_ar: string;

  @Prop({ required: true })
  logo: string;
}

export const TitleSchema = SchemaFactory.createForClass(Title);

const setTitleLogo = (doc: Title) => {
  const baseUrl = process.env.BASE_URL || '';
  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.logo) {
    doc.logo = addBaseUrl(doc.logo);
  }
};

TitleSchema.post<Title>('init', setTitleLogo);
TitleSchema.post<Title>('save', setTitleLogo);
TitleSchema.plugin(mongoosePaginate as any);
