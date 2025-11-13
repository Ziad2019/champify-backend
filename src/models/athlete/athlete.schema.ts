import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { TimeUtils } from 'src/shared/utils/time.utils';
import * as mongooseI18n from 'mongoose-i18n-localize';
import * as mongoosePaginate from 'mongoose-paginate-v2';

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      delete (ret as any).id;
      return ret;
    },
  },
})
export class Athlete extends Document {
  @Prop({
    type: {
      id: { type: MongooseSchema.Types.ObjectId, ref: 'Sport' },
      ranks: [
        {
          id: { type: MongooseSchema.Types.ObjectId, ref: 'SportRanks' },
          value: Number,
          _id: false,
        },
      ],
    },
    _id: false,
  })
  sport: {
    id?: MongooseSchema.Types.ObjectId;
    ranks?: { id: MongooseSchema.Types.ObjectId; value?: number }[];
  };

  @Prop({ type: Object, required: true, i18n: true })
  name_en: string;

  @Prop({ type: Object, required: true, i18n: true })
  name_ar: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Country' })
  country: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Rank' })
  rank: MongooseSchema.Types.ObjectId;

  // category removed

  @Prop()
  dateOfBirth: Date;

  @Prop()
  gender: string;

  @Prop()
  image: string;

  @Prop()
  bio_en: string;

  @Prop()
  bio_ar: string;

  @Prop()
  price: number;

  @Prop()
  marketing_rights: number;

  @Prop()
  return_revenue: number;

  @Prop({
    type: {
      club_name_en: String,
      club_name_ar: String,
      age: Number,
      height: Number,
      weight: Number,
      bio: String,
      experience: Number,
    },
    _id: false,
  })
  general_info: {
    club_en?: string;
    club_ar?: string;
    age?: number;
    height?: number;
    weight?: number;
    bio?: string;
    experience?: number;
    photo?: string;
  };

  @Prop({
    type: {
      national_ranking: Number,
      prize_money: Number,
      number_of_titles: Number,
      wins: Number,
      loses: Number,
      atp: Number,
    },
    _id: false,
  })
  sports_and_achievements: {
    national_ranking?: number;
    prize_money?: number;
    number_of_titles?: number;
    wins?: number;
    loses?: number;
    atp?: number;
  };

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Stock',
  })
  stockInfo: MongooseSchema.Types.ObjectId;

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'Sponsor' }])
  sponsors: MongooseSchema.Types.ObjectId[];

  @Prop([
    {
      social_media_id: {
        type: MongooseSchema.Types.ObjectId,
        ref: 'SocialMedia',
      },
      count: Number,
      _id: false,
    },
  ])
  social_media_followers: {
    social_media_id: MongooseSchema.Types.ObjectId;
    count: number;
  }[];

  @Prop([
    {
      title_id: { type: MongooseSchema.Types.ObjectId, ref: 'Title' },
      count: Number,
      _id: false,
    },
  ])
  titles_history: {
    title_id: MongooseSchema.Types.ObjectId;
    count: number;
  }[];

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'SignatureItems' }])
  signature_items: MongooseSchema.Types.ObjectId[];

  @Prop([
    {
      video: String,
      fund_goal: Number,
      investors_count: Number,
      cards_count: Number,
      campaign_goal: Number,
      bio: String,
      start_date: String,

      _id: false,
    },
  ])
  live_campaign?: {
    video?: string;
    fund_goal?: number;
    investors_count?: number;
    cards_count?: number;
    campaign_goal?: number;
    bio?: string;
    start_date?: string;

  }[];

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

  if (doc.general_info?.photo) {
    doc.general_info.photo = addBaseUrl(doc.general_info.photo);
  }

  // campaign photos/videos removed

  // sponsors are ObjectId refs now; no direct logo transformation here
  // titles_history entries contain ids and counts; no logo transformation here
};

AthleteSchema.post<Athlete>('init', setAthletePhoto);
AthleteSchema.post<Athlete>('save', setAthletePhoto);

AthleteSchema.virtual('numberOfTitles').get(function () {
  return this.titles_history ? this.titles_history.length : 0;
});
AthleteSchema.virtual('age').get(function () {
  return TimeUtils.calculateAge(this.dateOfBirth);
});

AthleteSchema.plugin(mongooseI18n, {
  locales: ['en', 'ar'],
  defaultLocale: 'en',
});

// Enable pagination
AthleteSchema.plugin(mongoosePaginate as any);
