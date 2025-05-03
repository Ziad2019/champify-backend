import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema()
export class Cart extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Athlete',
    required: true,
  })
  athlete: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Investor',
    required: true,
  })
  investor: MongooseSchema.Types.ObjectId;

  @Prop()
  cardsQuantity: number;

  @Prop({ default: 'active' })
  status: string;

  @Prop()
  totalPrice: number;

  @Prop()
  stockBelongTo: string;
}

export const CartSchema = SchemaFactory.createForClass(Cart);
