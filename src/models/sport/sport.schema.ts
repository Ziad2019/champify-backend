import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Sport extends Document {
  @Prop()
  name: string;

  @Prop()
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
