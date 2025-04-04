import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Athlete extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  user: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Sport' })
  sport: MongooseSchema.Types.ObjectId;

  @Prop()
  name: string;

  @Prop()
  country: string;

  @Prop()
  rank: string;

  @Prop()
  age: Date;

  @Prop()
  category: string;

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
      NumberOfTitles: Number,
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

  @Prop([
    {
      name: String,
      link: String,
      followers: Number,
    },
  ])
  socialMedia: {
    name: string;
    link: string;
    followers: number;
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

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Bank' })
  bankingInfo: MongooseSchema.Types.ObjectId;
}

export const AthleteSchema = SchemaFactory.createForClass(Athlete);

const setAthletePhoto = (doc: Athlete) => {
  const baseUrl = process.env.BASE_URL || '';

  const addBaseUrl = (url: string) =>
    url && !url.startsWith('http') ? `${baseUrl}${url}` : url;

  if (doc.generalInfo?.photo) {
    doc.generalInfo.photo = addBaseUrl(doc.generalInfo.photo);
  }
};

// Add the hooks for image URLs
AthleteSchema.post('init', setAthletePhoto);
AthleteSchema.post('save', setAthletePhoto);
