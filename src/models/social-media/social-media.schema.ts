import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class SocialMedia extends Document {
  @Prop({ required: true })
  platform: string; // 'instagram', 'tiktok', 'x'

  @Prop({ required: true })
  link: string;

  @Prop({ default: 0 })
  followers: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Athlete', required: true })
  athlete: MongooseSchema.Types.ObjectId;
}

export const SocialMediaSchema = SchemaFactory.createForClass(SocialMedia);
