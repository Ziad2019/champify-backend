import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema()
export class Cart extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Investor',
    required: true,
  })
  investor: MongooseSchema.Types.ObjectId;

  @Prop([
    {
      athlete: {
        type: MongooseSchema.Types.ObjectId,
        ref: 'Athlete',
      },
      quantity: {
        type: Number,
      },
      belongTo: {
        type: String,
        default: null,
      },
      _id: false,
    },
  ])
  stocks: [
    {
      athlete: MongooseSchema.Types.ObjectId;
      quantity: number;
      belongTo: string; // originally should be null otherwise it will be belong to another investor
    },
  ];

  @Prop({
    type: [MongooseSchema.Types.ObjectId],
    ref: 'Item',
  })
  signatureItems: MongooseSchema.Types.ObjectId[];

  @Prop()
  totalPrice: number;
}

export const CartSchema = SchemaFactory.createForClass(Cart);
