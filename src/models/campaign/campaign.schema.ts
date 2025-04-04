import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Athlete } from '../athlete/athlete.schema';
import { TimeUtils } from 'src/shared/utils/time.utils';

@Schema()
export class Campaign extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Athlete', required: true })
  athlete: Athlete;

  @Prop({ default: 0 })
  fund: number;

  @Prop({ required: true })
  goal: string;

  @Prop()
  brief: string;

  @Prop()
  photo: string;

  @Prop()
  video: string;

  @Prop({ default: 100 })
  totalCards: number;

  @Prop({ required: true })
  cardPriceUsd: number;

  @Prop({ default: () => TimeUtils.formatForDisplay(new Date()) })
  createdAt: string;
}

export const CampaignSchema = SchemaFactory.createForClass(Campaign);

const setCampaignLogo = (doc: Campaign) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.photo) {
    doc.photo = addBaseUrl(doc.photo);
  }

  if (doc.video) {
    doc.video = addBaseUrl(doc.video);
  }
};

// Add the hooks for image URLs
CampaignSchema.post('init', setCampaignLogo);
CampaignSchema.post('save', setCampaignLogo);
