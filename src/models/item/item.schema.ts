import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Item extends Document {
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
  bio: string;
}

export const ItemSchema = SchemaFactory.createForClass(Item);

const setItemLogo = (doc: Item) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.photo) {
    doc.photo = addBaseUrl(doc.photo);
  }
};

// Add the hooks for image URLs
<<<<<<< HEAD
ItemSchema.post<Item>('init', setItemLogo);
ItemSchema.post<Item>('save', setItemLogo);
=======
ItemSchema.post('init' as any, setItemLogo);
ItemSchema.post('save', setItemLogo);
>>>>>>> 3a1c357a1616a5855caa0fb103e20f3126f36644
