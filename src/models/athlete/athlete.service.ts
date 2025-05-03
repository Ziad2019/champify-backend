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

@Injectable()
export class AthleteService {
  constructor(
    @InjectModel(Athlete.name) private athleteModel: Model<Athlete>,
    private readonly socialMediaService: SocialMediaService,
    private readonly itemService: ItemService,
    private readonly athleteCardService: AthleteCardService,
  ) {}

  async create(dto: CreateAthleteDto): Promise<Athlete> {
    const { socialMedia, signatureItems, cardInfo, ...data } = dto;
    let promisedSocialMedia, promisedSignatureItems, promisedCardInfo;
    const athlete = await this.athleteModel.create(data);

    if (socialMedia) {
      promisedSocialMedia = this.socialMediaService.handleSocialMediaAccounts(
        dto.socialMedia,
        athlete._id.toString(),
      );
    }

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
    ageRanges: { range: string; count: number }[];
  }> {
    // Define the age ranges
    const ageRanges = [
      { range: '15-18', min: 15, max: 18 },
      { range: '18-20', min: 18, max: 20 },
      { range: '20-25', min: 20, max: 25 },
      { range: '25-30', min: 25, max: 30 },
      { range: '30-40', min: 30, max: 40 },
    ];

    // Single aggregation pipeline with facets
    const results = await this.athleteModel.aggregate([
      {
        $facet: {
          // Sports facet
          sports: [
            { $group: { _id: '$sport', count: { $sum: 1 } } },
            {
              $lookup: {
                from: 'sports',
                localField: '_id',
                foreignField: '_id',
                as: 'sportDetails',
              },
            },
            { $unwind: '$sportDetails' },
            { $project: { _id: 1, name: '$sportDetails.name', count: 1 } },
          ],

          // Ranks facet
          ranks: [
            { $group: { _id: '$rank', count: { $sum: 1 } } },
            {
              $lookup: {
                from: 'ranks',
                localField: '_id',
                foreignField: '_id',
                as: 'rankDetails',
              },
            },
            { $unwind: '$rankDetails' },
            { $project: { _id: 1, name: '$rankDetails.name', count: 1 } },
          ],

          // Countries facet
          countries: [
            { $group: { _id: '$country', count: { $sum: 1 } } },
            { $project: { _id: 1, name: '$_id', count: 1 } },
          ],

          // Age ranges facet - we'll process this differently
          ageGroups: [
            {
              $group: {
                _id: {
                  '15-18': {
                    $and: [{ $gte: ['$age', 15] }, { $lte: ['$age', 18] }],
                  },
                  '18-20': {
                    $and: [{ $gte: ['$age', 18] }, { $lte: ['$age', 20] }],
                  },
                  '20-25': {
                    $and: [{ $gte: ['$age', 20] }, { $lte: ['$age', 25] }],
                  },
                  '25-30': {
                    $and: [{ $gte: ['$age', 25] }, { $lte: ['$age', 30] }],
                  },
                  '30-40': {
                    $and: [{ $gte: ['$age', 30] }, { $lte: ['$age', 40] }],
                  },
                },
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

    // Process age ranges to match the expected format
    const ageRangeResults = await Promise.all(
      ageRanges.map(async (range) => {
        const count = await this.athleteModel.countDocuments({
          age: { $gte: range.min, $lte: range.max },
        });
        return { range: range.range, count };
      }),
    );

    return {
      sports: results[0].sports || [],
      ranks: results[0].ranks || [],
      countries: results[0].countries || [],
      ageRanges: ageRangeResults,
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
