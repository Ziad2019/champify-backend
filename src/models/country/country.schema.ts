import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true })
export class Country extends Document {
  @Prop({ type: Object, required: true, i18n: true })
  name_en: string;

  @Prop({ type: Object, required: true, i18n: true })
  name_ar: string;

  @Prop()
  flag: string;
}

export const CountrySchema = SchemaFactory.createForClass(Country);

const setCountryFlag = (doc: Country) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.flag) {
    doc.flag = addBaseUrl(doc.flag);
  }
};

// Add the hooks for image URLs
CountrySchema.post<Country>('init', setCountryFlag);
CountrySchema.post<Country>('save', setCountryFlag);

// Enable pagination
CountrySchema.plugin(mongoosePaginate as any);
