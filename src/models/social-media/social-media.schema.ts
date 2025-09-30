import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true })
export class SocialMedia extends Document {
  @Prop({ required: true })
  name_en: string; // 'instagram', 'tiktok', 'x'

  @Prop({ required: true })
  name_ar: string;

  @Prop()
  logo: string;
}

export const SocialMediaSchema = SchemaFactory.createForClass(SocialMedia);
const setSocialMediaLogo = (doc: SocialMedia) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.logo) {
    doc.logo = addBaseUrl(doc.logo);
  }
};

// Add the hooks for image URLs
SocialMediaSchema.post<SocialMedia>('init', setSocialMediaLogo);
SocialMediaSchema.post<SocialMedia>('save', setSocialMediaLogo);

// Enable pagination
SocialMediaSchema.plugin(mongoosePaginate as any);
