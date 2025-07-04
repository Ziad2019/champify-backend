import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Cart extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Investor',
    required: true,
  })
  investor: Types.ObjectId;

  @Prop([
    {
      athlete: {
        type: MongooseSchema.Types.ObjectId,
        ref: 'Athlete',
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
      },
      belongTo: {
        type: MongooseSchema.Types.ObjectId,
        ref: 'Investor',
        default: null,
      },
    },
  ])
  stocks: {
    athlete: Types.ObjectId;
    quantity: number;
    belongTo: Types.ObjectId | null;
  }[];

  @Prop([
    {
      item: {
        type: MongooseSchema.Types.ObjectId,
        ref: 'SignatureItem',
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
      },
    },
  ])
  signatureItems: {
    item: Types.ObjectId;
    quantity: number;
  }[];

  @Prop({ default: 0 })
  totalPrice: number;
}

export const CartSchema = SchemaFactory.createForClass(Cart);
