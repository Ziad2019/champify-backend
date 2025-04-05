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
import { CountryService } from '../country/country.service';
import { SportService } from '../sport/sport.service';
import { APIFeatures } from 'src/shared/utils/api-features.utils';
import { TimeUtils } from 'src/shared/utils/time.utils';
import { SocialMediaService } from '../social-media/social-media.service';
import { ItemService } from '../item/item.service';
import { CategoryService } from '../category/category.service';
import { RankService } from '../rank/rank.service';
import { isMongoId } from 'class-validator';

@Injectable()
export class AthleteService {
  constructor(
    @InjectModel(Athlete.name) private athleteModel: Model<Athlete>,
    private sportService: SportService,
    private countryService: CountryService,
    private readonly socialMediaService: SocialMediaService,
    private readonly itemService: ItemService,
    private readonly categoryService: CategoryService,
    private readonly rankService: RankService,
  ) {}

  async create(dto: CreateAthleteDto): Promise<Athlete> {
    const { socialMedia, signatureItems, ...data } = dto;
    const refrenceProps = [];
    const athlete = await this.athleteModel.create(data);
    if (socialMedia) {
      refrenceProps.push(
        this.socialMediaService.handleSocialMediaAccounts(
          dto.socialMedia,
          athlete._id.toString(),
        ),
      );
    }
    if (signatureItems) {
      refrenceProps.push(
        this.itemService.handleAthleteItems(
          signatureItems,
          athlete._id.toString(),
        ),
      );
    }
    await Promise.all([...refrenceProps]);
    return athlete;
  }

  async findAll(query: any): Promise<Athlete[]> {
    await this.checkRefrenceValues(query);
    const countDocuments = await this.athleteModel.countDocuments();
    const preparedQuery = TimeUtils.prepareAgeFilters(query);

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
      })
      .populate({
        path: 'sport rank category',
        select: 'name logo',
      });

    // Apply API features
    const features = new APIFeatures(baseQuery, preparedQuery)
      .filter()
      .sort()
      .limitFields()
      .paginate(countDocuments);

    // Execute query
    return await features.mongooseQuery;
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

      // Lookup sport data
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: '$category' },

      // Lookup sport data
      {
        $lookup: {
          from: 'countries',
          localField: 'country',
          foreignField: '_id',
          as: 'country',
        },
      },
      { $unwind: '$country' },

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
