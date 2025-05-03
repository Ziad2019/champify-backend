import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Investor extends Document {
  @Prop()
  name: string;

  @Prop()
  email: string;

  @Prop()
  password: string;

  @Prop()
  favSports: [string];

  @Prop()
  favAthletesCountries: [string];
}

export const InvestorSchema = SchemaFactory.createForClass(Investor);
