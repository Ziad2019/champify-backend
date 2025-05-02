import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { TimeUtils } from 'src/shared/utils/time.utils';

@Schema({
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class InvestorStock extends Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Investor',
    required: true,
  })
  investor: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Athlete',
    required: true,
  })
  athlete: MongooseSchema.Types.ObjectId;

  @Prop()
  cardsQuantity: number;

  @Prop({ default: 'buying' })
  stockType: string;

  @Prop({ default: () => TimeUtils.formatForDisplay(new Date()) })
  transactionDate: string;
}

export const InvestorStockSchema = SchemaFactory.createForClass(InvestorStock);
