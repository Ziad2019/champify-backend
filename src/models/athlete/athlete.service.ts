import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { Athlete } from './athlete.schema';
import { CreateAthleteDto } from './dtos/create-athlete.dto';
import { UpdateAthleteDto } from './dtos/update-athlete.dto';
import { APIFeatures } from 'src/shared/utils/api-features.utils';
import { SocialMediaService } from '../social-media/social-media.service';
import { ItemService } from '../item/item.service';
import { isMongoId } from 'class-validator';
import { AthleteCardService } from '../athlete-card/athlete-card.service';
import { Sport } from '../sport/sport.schema';
import { Rank } from '../rank/rank.schema';
import { Country } from '../country/country.schema';

@Injectable()
export class AthleteService {
  constructor(
    @InjectModel(Athlete.name) private athleteModel: Model<Athlete>,
    @InjectModel(Sport.name) private sportModel: Model<Sport>,
    @InjectModel(Rank.name) private rankModel: Model<Rank>,
    @InjectModel(Country.name) private countryModel: Model<Country>,
    private readonly socialMediaService: SocialMediaService,
    private readonly itemService: ItemService,
    private readonly athleteCardService: AthleteCardService,
  ) {}

  async create(dto: CreateAthleteDto): Promise<Athlete> {
    const { socialMedia, signatureItems, cardInfo, ...data } = dto;
    let promisedSocialMedia, promisedSignatureItems, promisedCardInfo;

    const athlete = await this.athleteModel.create(data);

    if (signatureItems) {
      promisedSignatureItems = this.itemService.handleAthleteItems(
        signatureItems,
        athlete._id.toString(),
      );
    }

    if (cardInfo) {
      promisedCardInfo = this.athleteCardService.create({
        ...cardInfo,
        athlete: athlete._id.toString(),
      });
    }

    const [_, __, card] = await Promise.all([
      promisedSocialMedia,
      promisedSignatureItems,
      promisedCardInfo,
    ]);

    athlete.cardInfo = card._id.toString();
    await athlete.save();
    return athlete;
  }

  async findAll(query: any): Promise<Athlete[]> {
    await this.checkRefrenceValues(query);
    const countDocuments = await this.athleteModel.countDocuments();

    // Base query with proper field selection
    const baseQuery = this.athleteModel
      .find()
      .select({
        name: 1,
        rank: 1,
        category: 1,
        sport: 1,
        'generalInfo.photo': 1,
        'sportAndAchievements.atpItfRanking': 1,
        cardInfo: 1,
      })
      .populate({
        path: 'sport rank category',
        select: 'name logo',
      })
      .populate({
        path: 'cardInfo',
        select: 'priceUsd',
      });

    // Apply API features
    const features = new APIFeatures(baseQuery, query)
      .filter()
      .sort()
      .limitFields()
      .paginate(countDocuments);

    // Execute query
    return await features.mongooseQuery;
  }

  async getCategoryCounts(): Promise<{
    sports: { _id: string; name: string; count: number }[];
    ranks: { _id: string; name: string; count: number }[];
    countries: { _id: string; name: string; count: number }[];
    age: { name: string; count: number }[];
  }> {
    // Get all possible values for sports, ranks, and countries
    const [allSports, allRanks, allCountries] = await Promise.all([
      this.sportModel.find().lean(),
      this.rankModel.find().lean(),
      this.countryModel.find().lean()
    ]);

    const results = await this.athleteModel.aggregate([
      {
        $facet: {
          // Sports facet - count athletes by sport
          sports: [
            { $match: { sport: { $exists: true, $ne: null } } },
            { $group: { _id: '$sport', count: { $sum: 1 } } },
            {
              $lookup: {
                from: 'sports',
                localField: '_id',
                foreignField: '_id',
                as: 'sportDetails',
              },
            },
            { $unwind: { path: '$sportDetails', preserveNullAndEmptyArrays: true } },
            { 
              $project: { 
                _id: '$_id', 
                name: { $ifNull: ['$sportDetails.name', 'Unknown'] }, 
                count: 1 
              } 
            },
            { $sort: { count: -1 } }
          ],

          // Ranks facet - count athletes by rank
          ranks: [
            { $match: { rank: { $exists: true, $ne: null } } },
            { $group: { _id: '$rank', count: { $sum: 1 } } },
            {
              $lookup: {
                from: 'ranks',
                localField: '_id',
                foreignField: '_id',
                as: 'rankDetails',
              },
            },
            { $unwind: { path: '$rankDetails', preserveNullAndEmptyArrays: true } },
            { 
              $project: { 
                _id: '$_id', 
                name: { $ifNull: ['$rankDetails.name', 'Unknown'] }, 
                count: 1 
              } 
            },
            { $sort: { count: -1 } }
          ],

          // Countries facet - count athletes by country
          countries: [
            { $match: { country: { $exists: true, $ne: null } } },
            { $group: { _id: '$country', count: { $sum: 1 } } },
            {
              $lookup: {
                from: 'countries',
                localField: '_id',
                foreignField: '_id',
                as: 'countryDetails',
              },
            },
            { $unwind: { path: '$countryDetails', preserveNullAndEmptyArrays: true } },
            { 
              $project: { 
                _id: '$_id', 
                name: { $ifNull: ['$countryDetails.name', 'Unknown'] }, 
                count: 1 
              } 
            },
            { $sort: { count: -1 } }
          ],

          // Age ranges facet - count athletes by age range
          age: [
            { $match: { age: { $exists: true, $ne: null } } },
            {
              $project: {
                ageRange: {
                  $switch: {
                    branches: [
                      { case: { $and: [{ $gte: ['$age', 16] }, { $lt: ['$age', 18] }] }, then: '16-18' },
                      { case: { $and: [{ $gte: ['$age', 18] }, { $lt: ['$age', 20] }] }, then: '18-20' },
                      { case: { $and: [{ $gte: ['$age', 20] }, { $lt: ['$age', 25] }] }, then: '20-25' },
                      { case: { $and: [{ $gte: ['$age', 25] }, { $lt: ['$age', 30] }] }, then: '25-30' },
                      { case: { $and: [{ $gte: ['$age', 30] }, { $lte: ['$age', 40] }] }, then: '30-40' }
                    ],
                    default: 'Other'
                  }
                }
              }
            },
            {
              $group: {
                _id: '$ageRange',
                count: { $sum: 1 }
              }
            },
            {
              $project: {
                _id: 0,
                range: '$_id',
                count: 1
              }
            },
            { $sort: { count: -1 } }
          ]
        }
      }
    ]);

    // Create lookup maps for quick access to counts
    const sportCountMap = new Map<string, { _id: string; name: string; count: number }>(
      (results[0].sports || []).map(sport => [
        String(sport._id), 
        { 
          _id: String(sport._id), 
          name: String(sport.name), 
          count: Number(sport.count) 
        }
      ])
    );
    
    const rankCountMap = new Map<string, { _id: string; name: string; count: number }>(
      (results[0].ranks || []).map(rank => [
        String(rank._id), 
        { 
          _id: String(rank._id), 
          name: String(rank.name), 
          count: Number(rank.count) 
        }
      ])
    );
    
    const countryCountMap = new Map<string, { _id: string; name: string; count: number }>(
      (results[0].countries || []).map(country => [
        String(country._id), 
        { 
          _id: String(country._id), 
          name: String(country.name), 
          count: Number(country.count) 
        }
      ])
    );

    // Prepare age ranges with zero counts for missing ranges
    const ageRanges = results[0].ageRanges || [];
    const defaultAgeRanges = ['16-18', '18-20', '20-25', '25-30', '30-40'];
    const ageRangeMap = new Map<string, number>(
      ageRanges.map(r => [String(r.range), Number(r.count) || 0])
    );
    
    const completeAgeRanges: { name: string; count: number }[] = defaultAgeRanges.map(name => ({
      name,
      count: Number(ageRangeMap.get(name)) || 0
    }));

    // Fill in missing sports with zero counts
    const completeSports: { _id: string; name: string; count: number }[] = allSports.map(sport => {
      const sportId = sport._id.toString();
      const existingSport = sportCountMap.get(sportId);
      return existingSport ? {
        _id: sportId,
        name: existingSport.name,
        count: existingSport.count
      } : {
        _id: sportId,
        name: sport.name,
        count: 0
      };
    }).sort((a, b) => b.count - a.count);

    // Fill in missing ranks with zero counts
    const completeRanks: { _id: string; name: string; count: number }[] = allRanks.map(rank => {
      const rankId = rank._id.toString();
      const existingRank = rankCountMap.get(rankId);
      return existingRank ? {
        _id: rankId,
        name: existingRank.name,
        count: existingRank.count
      } : {
        _id: rankId,
        name: rank.name,
        count: 0
      };
    }).sort((a, b) => b.count - a.count);

    // Fill in missing countries with zero counts
    const completeCountries: { _id: string; name: string; count: number }[] = allCountries.map(country => {
      const countryId = country._id.toString();
      const existingCountry = countryCountMap.get(countryId);
      return existingCountry ? {
        _id: countryId,
        name: existingCountry.name,
        count: existingCountry.count
      } : {
        _id: countryId,
        name: country.name,
        count: 0
      };
    }).sort((a, b) => b.count - a.count);

    // Return the complete lists with zero counts for missing items
    return {
      sports: completeSports,
      ranks: completeRanks,
      countries: completeCountries,
      age: completeAgeRanges
    };
  }

  async findOne(id: string): Promise<any> {
    const result = await this.athleteModel.aggregate([
      // Match the athlete by ID
      { $match: { _id: new mongoose.Types.ObjectId(id) } },

      // Lookup sport data
      {
        $lookup: {
          from: 'sports',
          localField: 'sport',
          foreignField: '_id',
          as: 'sport',
        },
      },
      { $unwind: '$sport' },

      // Lookup rank data
      {
        $lookup: {
          from: 'ranks',
          localField: 'rank',
          foreignField: '_id',
          as: 'rank',
        },
      },
      { $unwind: '$rank' },

      // Lookup category data
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: '$category' },

      // Lookup country data
      {
        $lookup: {
          from: 'countries',
          localField: 'country',
          foreignField: '_id',
          as: 'country',
        },
      },
      { $unwind: '$country' },

      // Lookup card info
      {
        $lookup: {
          from: 'athletecards', // Make sure this matches your actual collection name in MongoDB
          localField: 'cardInfo',
          foreignField: '_id',
          as: 'cardInfo',
        },
      },
      { $unwind: { path: '$cardInfo', preserveNullAndEmptyArrays: true } }, // Using preserveNullAndEmptyArrays to handle athletes without cards

      // Project to shape the final output
      {
        $project: {
          athlete: {
            _id: 1,
            name: '$name',
            generalInfo: '$generalInfo',
            sportAndAchievements: '$sportAndAchievements',
            socialMedia: '$socialMedia',
            sponsors: '$sponsors',
            campaign: '$campaign',
            sport: '$sport',
            rank: '$rank',
            category: '$category',
            cardInfo: '$cardInfo', // Include cardInfo in the projection
          },
          items: 1,
        },
      },
    ]);

    if (result.length === 0) {
      throw new NotFoundException('No athlete exists for this ID');
    }

    return result[0];
  }

  async update(id: string, dto: UpdateAthleteDto): Promise<Athlete> {
    const data = { ...dto };
    // First fetch the existing athlete to preserve nested fields
    const existingAthlete = await this.athleteModel.findById(id);
    if (!existingAthlete) throw new NotFoundException('Athlete not found');

    // Handle nested objects by merging with existing data
    const nestedFields = [
      'generalInfo',
      'sportAndAchievements',
      'charitable',
      'campaign',
      'bankingInfo',
    ];

    nestedFields.forEach((field) => {
      if (
        data[field] &&
        typeof data[field] === 'object' &&
        !Array.isArray(data[field])
      ) {
        data[field] = {
          ...existingAthlete[field]?.toObject(),
          ...data[field],
        };
      }
    });

    const { sponsors, articles, ...otherFields } = data;
    const updateOperation: any = { ...otherFields };

    const arrayUpdates: any = {};
    if (sponsors?.length) arrayUpdates.sponsors = { $each: sponsors };
    if (articles?.length) arrayUpdates.articles = { $each: articles };

    const updateOptions = { new: true };
    let updateResult;

    if (Object.keys(arrayUpdates).length > 0) {
      await this.athleteModel.updateOne({ _id: id }, { $push: arrayUpdates });

      updateResult = await this.athleteModel.findByIdAndUpdate(
        id,
        updateOperation,
        updateOptions,
      );
    } else {
      updateResult = await this.athleteModel.findByIdAndUpdate(
        id,
        updateOperation,
        updateOptions,
      );
    }

    return updateResult;
  }

  async checkRefrenceValues(query) {
    const checks = ['sport', 'country', 'category', 'rank'];
    for (const check of checks) {
      const currentValue = query[check];
      if (currentValue && !isMongoId(currentValue)) {
        throw new BadRequestException('Invalid mongo id format...');
      }
    }
  }
}
