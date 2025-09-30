import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true })
export class Sponsor extends Document {
  @Prop({ required: true })
  name_en: string;

  @Prop({ required: true })
  name_ar: string;

  @Prop({ required: true })
  logo: string;
}

export const SponsorSchema = SchemaFactory.createForClass(Sponsor);

const setSponsorLogo = (doc: Sponsor) => {
  const baseUrl = process.env.BASE_URL || '';
  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.logo) {
    doc.logo = addBaseUrl(doc.logo);
  }
};

SponsorSchema.post<Sponsor>('init', setSponsorLogo);
SponsorSchema.post<Sponsor>('save', setSponsorLogo);
SponsorSchema.plugin(mongoosePaginate as any);
