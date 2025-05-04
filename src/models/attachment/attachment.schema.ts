import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Attachment extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    refPath: 'userModel', // Dynamic reference based on 'userModel'
  })
  user: MongooseSchema.Types.ObjectId;

  @Prop({
    type: String,
    enum: ['Attachment', 'Investor'],
    default: 'Investor',
  })
  userModel: string;

  @Prop()
  type: string;

  @Prop()
  name: string;

  @Prop({ required: true })
  file: string;
}

export const AttachmentSchema = SchemaFactory.createForClass(Attachment);
const setAttachmentPhoto = (doc: Attachment) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.file) {
    doc.file = addBaseUrl(doc.file);
  }
};

AttachmentSchema.post<Attachment>('init', setAttachmentPhoto);
AttachmentSchema.post<Attachment>('save', setAttachmentPhoto);
