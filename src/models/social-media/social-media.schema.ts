import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class SocialMedia extends Document {
  @Prop({ required: true })
  platform: string; // 'instagram', 'tiktok', 'x'

  @Prop()
  logo: string;
}

export const SocialMediaSchema = SchemaFactory.createForClass(SocialMedia);
