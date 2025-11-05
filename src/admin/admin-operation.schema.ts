import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true })
export class AdminOperation extends Document {
  @Prop({ required: true, unique: true })
  operationId: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  adminId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  operationType: string;

  @Prop({ default: 'pending' })
  status: 'pending' | 'authorized' | 'rejected';

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  authorizedBy?: MongooseSchema.Types.ObjectId;

  @Prop()
  authorizedAt?: Date;
}

export const AdminOperationSchema = SchemaFactory.createForClass(AdminOperation);
AdminOperationSchema.plugin(mongoosePaginate as any);



