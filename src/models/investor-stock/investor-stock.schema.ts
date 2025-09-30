import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { TimeUtils } from 'src/shared/utils/time.utils';

@Schema({
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      delete (ret as any).id;
      return ret;
    },
  },
  toObject: { virtuals: true },
})
export class InvestorStock extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Investor',
    required: true,
  })
  investor: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Athlete' })
  athlete?: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Item' })
  item?: MongooseSchema.Types.ObjectId;

  @Prop({ enum: ['Athlete', 'Item'], required: true })
  refType: 'Athlete' | 'Item';

  @Prop()
  ownedQuantity: number;

  @Prop({ default: 'buying' })
  stockType: string;

  @Prop()
  sellingSource: string;

  @Prop({ default: () => TimeUtils.formatForDisplay(new Date()) })
  transactionDate: string;
}

export const InvestorStockSchema = SchemaFactory.createForClass(InvestorStock);
