import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Sport extends Document {
  @Prop()
  sportName: string;
}
export type sportDocument = Sport & Document;

export const SportSchema = SchemaFactory.createForClass(Sport);
