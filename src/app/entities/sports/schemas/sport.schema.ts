import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ISport } from 'src/shared/interfaces/Country.interface';

@Schema({ timestamps: true })
export class Sport extends Document implements ISport {
  _id: Types.ObjectId;

  @Prop({ required: true })
  sportName: string;
}
export type sportDocument = Sport & Document;

export const SportSchema = SchemaFactory.createForClass(Sport);
