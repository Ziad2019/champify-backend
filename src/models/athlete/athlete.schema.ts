import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Athlete extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Sport' })
  sport: MongooseSchema.Types.ObjectId;

  @Prop()
  name: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Country' })
  country: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Rank' })
  rank: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category' })
  category: MongooseSchema.Types.ObjectId;

  @Prop()
  age: number;

  @Prop({
    type: {
      height: Number,
      weight: Number,
      resident: String,
      bio: String,
      experience: Number,
      photo: String,
    },
  })
  generalInfo: {
    height: number;
    weight: number;
    resident: string;
    bio: string;
    experience: number;
    photo: string;
  };

  @Prop({
    type: {
      atpItfRanking: Number,
      nationalRanking: Number,
      prizeMoney: Number,
      numberOfTitles: Number,
      wins: Number,
      losses: Number,
      club: String,
    },
  })
  sportAndAchievements: {
    atpItfRanking: number;
    nationalRanking: number;
    prizeMoney: number;
    numberOfTitles: number;
    wins: number;
    losses: number;
    club: string;
  };

  @Prop({
    type: {
      fund: Number,
      goal: String,
      brief: String,
      photo: String,
      video: String,
    },
  })
  campaign: {
    fund: number;
    goal: string;
    brief: string;
    photo: string;
    video: string;
  };

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'AthleteCard' })
  cardInfo: MongooseSchema.Types.ObjectId;

  @Prop([
    {
      name: String,
      link: String,
    },
  ])
  sponsors: {
    name: string;
    link: string;
  }[];

  @Prop([String])
  articles: string[];

  @Prop({
    type: {
      name: String,
      link: String,
    },
  })
  charitable: {
    name: string;
    link: string;
  };

  @Prop({
    type: {
      iban: String,
      accountNumber: Number,
    },
  })
  bankingInfo: {
    iban: string;
    accountNumber: number;
  };
}

export const AthleteSchema = SchemaFactory.createForClass(Athlete);

const setAthletePhoto = (doc: Athlete) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.generalInfo?.photo) {
    doc.generalInfo.photo = addBaseUrl(doc.generalInfo.photo);
  }

  if (doc.campaign?.photo) {
    doc.campaign.photo = addBaseUrl(doc.campaign.photo);
  }

  if (doc.campaign?.video) {
    doc.campaign.video = addBaseUrl(doc.campaign.video);
  }
};

AthleteSchema.post('init' as any, setAthletePhoto);
AthleteSchema.post('save', setAthletePhoto);
