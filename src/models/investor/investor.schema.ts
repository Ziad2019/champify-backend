import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema()
export class Investor extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
  })
  _id: MongooseSchema.Types.ObjectId;

  @Prop()
  favSports: [string];

  @Prop()
  favAthletesCountries: [string];

  @Prop()
  bio: string;
}

export const InvestorSchema = SchemaFactory.createForClass(Investor);
