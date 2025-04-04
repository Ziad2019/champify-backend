import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Attachment extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Athlete' })
  athlete: MongooseSchema.Types.ObjectId;

  @Prop()
  type: string;

  @Prop()
  name: string;

  @Prop({ required: true })
  file: string;
}

export const AttachmentSchema = SchemaFactory.createForClass(Attachment);
