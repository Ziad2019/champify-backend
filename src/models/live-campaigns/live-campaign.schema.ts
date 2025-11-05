import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({ timestamps: true, collection: 'live-campaigns' })
export class LiveCampaign extends Document {
  @Prop({ required: true, type: String, ref: 'Athlete' })
  athlete: string;

  @Prop({ required: true })
  cards_count: number;

  @Prop({ required: true })
  fund_goal: number;

  @Prop({ required: true, default: 0 })
  investors_count: number;

  @Prop({ required: true })
  campaign_goal: number;

  @Prop()
  video?: string;
}

export const LiveCampaignSchema = SchemaFactory.createForClass(LiveCampaign);

const addBaseUrl = (url: string) => {
  const baseUrl = process.env.BASE_URL || '';
  return url && !url.startsWith('http') ? `${baseUrl}${url}` : url;
};

const setVideoUrl = (doc: LiveCampaign) => {
  if (doc.video) doc.video = addBaseUrl(doc.video);
};

LiveCampaignSchema.post<LiveCampaign>('init', setVideoUrl);
LiveCampaignSchema.post<LiveCampaign>('save', setVideoUrl);

LiveCampaignSchema.plugin(mongoosePaginate as any);



