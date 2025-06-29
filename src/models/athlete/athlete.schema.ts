import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Schema as MongooseSchema } from 'mongoose';
import { TimeUtils } from 'src/shared/utils/time.utils';
import * as mongooseI18n from 'mongoose-i18n-localize';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      delete ret.id;
      return ret;
    },
  },
})
export class Athlete extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Sport' })
  sport: MongooseSchema.Types.ObjectId;

  @Prop({ type: Object, required: true, i18n: true })
  name_en: string;

  @Prop({ type: Object, required: true, i18n: true })
  name_ar: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Country' })
  country: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Rank' })
  rank: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category' })
  category: MongooseSchema.Types.ObjectId;

  @Prop()
  dateOfBirth: Date;

  @Prop()
  gender: string;

  @Prop({
    type: {
      height: Number,
      weight: Number,
      resident: String,
      bio: String,
      experience: Number,
      photo: String,
    },
    _id: false,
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
      wins: Number,
      losses: Number,
      club: String,
    },
    _id: false,
  })
  sportAndAchievements: {
    atpItfRanking: number;
    nationalRanking: number;
    prizeMoney: number;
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
      startDate: {
        type: String,
        default: () => TimeUtils.formatForDisplay(new Date())
      }
    },
    _id: false,
  })
  campaign: {
    fund: number;
    goal: string;
    brief: string;
    photo: string;
    video: string;
    startDate: string;
  };

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Stock',
  })
  stockInfo: MongooseSchema.Types.ObjectId;

  @Prop([
    {
      name: String,
      logo: String,
    },
  ])
  sponsors: {
    name: string;
    logo: string;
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

  @Prop([
    {
      media: { type: MongooseSchema.Types.ObjectId, ref: 'SocialMedia' },
      followers: Number,
      _id: false,
    },
  ])
  socialMedia: {
    media: MongooseSchema.Types.ObjectId;
    followers: number;
  }[];

  @Prop([
    {
      count: String,
      logo: String,
      _id: false,
    },
  ])
  titlesHistory: {
    count: string;
    logo: string;
  }[];

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'Item' }])
  signatureItems: MongooseSchema.Types.ObjectId[];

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

  if (doc.sponsors) {
    doc.sponsors.forEach((sponsor) => {
      if (sponsor.logo) {
        sponsor.logo = addBaseUrl(sponsor.logo);
      }
    });
  }

  if (doc.titlesHistory) {
    doc.titlesHistory.forEach((title) => {
      if (title.logo) {
        title.logo = addBaseUrl(title.logo);
      }
    });
  }
};

AthleteSchema.post<Athlete>('init', setAthletePhoto);
AthleteSchema.post<Athlete>('save', setAthletePhoto);

AthleteSchema.virtual('numberOfTitles').get(function () {
  return this.titlesHistory ? this.titlesHistory.length : 0;
});
AthleteSchema.virtual('age').get(function () {
  return TimeUtils.calculateAge(this.dateOfBirth);
});

AthleteSchema.plugin(mongooseI18n, {
  locales: ['en', 'ar'],
  defaultLocale: 'en',
});
