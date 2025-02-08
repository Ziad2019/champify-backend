import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ICountry } from 'src/shared/interfaces/Sport.interface';

@Schema({ timestamps: true })
export class Country extends Document implements ICountry {
  _id: Types.ObjectId;

  @Prop({ required: true })
  countryName: string;
}
export type countryDocument = Country & Document;

export const CountrySchema = SchemaFactory.createForClass(Country);
