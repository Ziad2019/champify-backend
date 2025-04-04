import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Bank extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Athlete',
    required: true,
    index: true,
  })
  athlete: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  iban: string;

  @Prop({ required: true })
  accountNumber: string;
}

export const BankSchema = SchemaFactory.createForClass(Bank);
