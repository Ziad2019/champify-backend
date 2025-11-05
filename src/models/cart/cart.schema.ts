import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types, Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: false })
export class StockEntry {
  @Prop({
    type: String,
    required: true,
    enum: ['Athlete', 'SignatureItems'],
  })
  refType: 'Athlete' | 'SignatureItems';

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    required: true,
    refPath: 'stocks.refType',
  })
  refId: Types.ObjectId;

  @Prop({
    type: Number,
    required: true,
    min: 1,
  })
  quantity: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'InvestorStock',
    default: null,
  })
  belongTo?: Types.ObjectId | null;

  refData?: any;
}

export const StockEntrySchema = SchemaFactory.createForClass(StockEntry);

@Schema({ timestamps: true })
export class Cart extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Investor',
    required: true,
  })
  investor: Types.ObjectId;

  @Prop({ type: [StockEntrySchema], default: [] })
  stocks: StockEntry[];

  @Prop({ default: 0 })
  totalPrice: number;

  createdAt?: Date;
  updatedAt?: Date;
}

export const CartSchema = SchemaFactory.createForClass(Cart);
