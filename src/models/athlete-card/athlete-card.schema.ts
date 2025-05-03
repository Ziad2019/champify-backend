import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class AthleteCard extends Document {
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

export const AthleteCardSchema = SchemaFactory.createForClass(AthleteCard);

AthleteCardSchema.virtual('leftQuantity').get(function () {
  return this.availableQuantity - this.soldQuantity;
});
