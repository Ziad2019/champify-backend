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

  @Prop([{
    athlete: {
      type: MongooseSchema.Types.ObjectId,
      ref: 'Athlete'
    },
    quantity: {
      type: Number,
    },
    belongTo: {
      type: String,
      default: null
    }
  }])
  stocks: [{
    athlete: MongooseSchema.Types.ObjectId;
    quantity: number;
    belongTo: string; // originally should be null otherwise it will be belong to another investor
  }]

  @Prop([{
    item: {
      type: MongooseSchema.Types.ObjectId,
      ref: 'SignatureItem'
    },
    quantity: Number
  }])
  signatureItems: [{
    item: MongooseSchema.Types.ObjectId;
    quantity: number;
  }];

  @Prop()
  totalPrice: number;
}

export const CartSchema = SchemaFactory.createForClass(Cart);
