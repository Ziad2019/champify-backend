import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true })
export class SignatureItems extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Athlete',
    required: true,
  })
  athlete: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  price: number;

  @Prop()
  photo: string;

  @Prop()
  availableQuantity: number;

  @Prop({ default: 0 })
  soldQuantity: number;

  @Prop()
  bio: string;
}

export const SignatureItemsSchema =
  SchemaFactory.createForClass(SignatureItems);

const setSignatureItemsLogo = (doc: SignatureItems) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.photo) {
    doc.photo = addBaseUrl(doc.photo);
  }
};

// Add the hooks for image URLs
SignatureItemsSchema.post<SignatureItems>('init' as any, setSignatureItemsLogo);
SignatureItemsSchema.post<SignatureItems>('save', setSignatureItemsLogo);

SignatureItemsSchema.plugin(mongoosePaginate as any);
