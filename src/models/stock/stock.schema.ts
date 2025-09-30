import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      delete (ret as any).id;
      return ret;
    },
  },
})
export class Stock extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Athlete',
    required: true,
  })
  athlete: MongooseSchema.Types.ObjectId;

  @Prop()
  availableQuantity: number;

  @Prop({ default: 0 })
  soldQuantity: number;

  @Prop()
  priceUsd: number;
}

export const StockSchema = SchemaFactory.createForClass(Stock);
