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
import { ItemService } from '../item/item.service';
import { isMongoId } from 'class-validator';
import { StockService } from '../stock/stock.service';
import { Sport } from '../sport/sport.schema';
import { Rank } from '../rank/rank.schema';
import { Country } from '../country/country.schema';
import { TimeUtils } from 'src/shared/utils/time.utils';
import { I18nContext } from 'nestjs-i18n';

@Injectable()
export class AthleteService {
  constructor(
    @InjectModel(Athlete.name) private athleteModel: Model<Athlete>,
    @InjectModel(Sport.name) private sportModel: Model<Sport>,
    @InjectModel(Rank.name) private rankModel: Model<Rank>,
    @InjectModel(Country.name) private countryModel: Model<Country>,
    private readonly itemService: ItemService,
    private readonly stockService: StockService,
  ) {}

  async create(dto: CreateAthleteDto): Promise<Athlete> {
    const { signatureItems, stockInfo, ...data } = dto;
    let promisedSocialMedia, promisedSignatureItems, promisedStockInfo;

    const athlete = await this.athleteModel.create(data);

    if (signatureItems) {
      promisedSignatureItems = this.itemService.handleAthleteItems(
        signatureItems,
        athlete._id.toString(),
      );
    }

    if (stockInfo) {
      promisedStockInfo = this.stockService.create({
        ...stockInfo,
        athlete: athlete._id.toString(),
      });
    }

    const [_, sigItems, stock] = await Promise.all([
      promisedSocialMedia,
      promisedSignatureItems,
      promisedStockInfo,
    ]);

    athlete.stockInfo = stock._id.toString();
    athlete.signatureItems = sigItems;

    await athlete.save();
    return athlete;
  }

  async findAll(query: any) {
    await this.checkRefrenceValues(query);
    const countDocuments = await this.athleteModel.countDocuments();
    const preparedQuery = TimeUtils.prepareAgeFilters(query);

    // Handle text search for name_en
    if (preparedQuery.name_en) {
      const nameFilter = preparedQuery.name_en;
      delete preparedQuery.name_en;

      // For mongoose-i18n-localize, we need to use a different approach
      // Add a regex search for name_en.en field
      preparedQuery.$or = [
        { 'name_en.en': { $regex: nameFilter, $options: 'i' } },
        { name_en: { $regex: nameFilter, $options: 'i' } },
      ];
    }

    // Base query with proper field selection
    const baseQuery = this.athleteModel
      .find()
      .select({
        name_en: 1,
        name_ar: 1,
        rank: 1,
        category: 1,
        sport: 1,
        'generalInfo.photo': 1,
        'sportAndAchievements.atpItfRanking': 1,
        stockInfo: 1,
      })
      .populate({
        path: 'sport rank category country',
        select: 'name logo flag',
      })
      .populate({
        path: 'stockInfo',
        select: 'priceUsd',
      });

    // Apply API features
    const features = new APIFeatures(baseQuery, preparedQuery)
      .filter()
      .sort()
      .limitFields()
      .paginate(countDocuments);

    // Execute query
    const athletes = await features.mongooseQuery;
    const paginationResults = features.paginationResults;
    const data = this.athleteModel.schema.methods.toObjectLocalizedOnly(
      athletes,
      I18nContext.current().lang,
    );
    return {
      paginationResults,
      data,
    };
  }

  async getCategoryCounts() {
    // Get all possible values for reference models
    const [allSports, allRanks, allCountries] = await Promise.all([
      this.sportModel.find().lean(),
      this.rankModel.find().lean(),
      this.countryModel.find().lean(),
    ]);

    // Single aggregation with multiple facets
    const results = await this.athleteModel.aggregate([
      {
        $facet: {
          // Sports facet
          sports: [
            { $match: { sport: { $exists: true, $ne: null } } },
            { $group: { _id: '$sport', count: { $sum: 1 } } },
          ],

          // Ranks facet
          ranks: [
            { $match: { rank: { $exists: true, $ne: null } } },
            { $group: { _id: '$rank', count: { $sum: 1 } } },
          ],

          // Countries facet
          countries: [
            { $match: { country: { $exists: true, $ne: null } } },
            { $group: { _id: '$country', count: { $sum: 1 } } },
          ],

          // Age ranges facet
          age: [
            { $match: { dateOfBirth: { $exists: true, $ne: null } } },
            {
              $project: {
                age: {
                  $floor: {
                    $divide: [
                      { $subtract: [new Date(), '$dateOfBirth'] },
                      365 * 24 * 60 * 60 * 1000,
                    ],
                  },
                },
              },
            },
            {
              $project: {
                ageRange: {
                  $switch: {
                    branches: [
                      {
                        case: {
                          $and: [{ $gte: ['$age', 16] }, { $lt: ['$age', 18] }],
                        },
                        then: '16-18',
                      },
                      {
                        case: {
                          $and: [{ $gte: ['$age', 18] }, { $lt: ['$age', 20] }],
                        },
                        then: '18-20',
                      },
                      {
                        case: {
                          $and: [{ $gte: ['$age', 20] }, { $lt: ['$age', 25] }],
                        },
                        then: '20-25',
                      },
                      {
                        case: {
                          $and: [{ $gte: ['$age', 25] }, { $lt: ['$age', 30] }],
                        },
                        then: '25-30',
                      },
                      {
                        case: {
                          $and: [
                            { $gte: ['$age', 30] },
                            { $lte: ['$age', 40] },
                          ],
                        },
                        then: '30-40',
                      },
                    ],
                    default: null,
                  },
                },
              },
            },
            { $match: { ageRange: { $ne: null } } },
            { $group: { _id: '$ageRange', count: { $sum: 1 } } },
            { $project: { name: '$_id', count: 1, _id: 0 } },
          ],

          // Gender facet - NEW
          gender: [
            { $match: { gender: { $exists: true, $ne: null } } },
            { $group: { _id: '$gender', count: { $sum: 1 } } },
            { $project: { name: '$_id', count: 1, _id: 0 } },
          ],
        },
      },
    ]);

    // Single function to process entity counts
    const processEntityCounts = <T extends { _id: any; name: string }>(
      allEntities: T[],
      counts: { _id: any; count: number }[],
    ) => {
      const countMap = new Map(
        counts.map((c) => [String(c._id), Number(c.count)]),
      );

      return allEntities
        .map((entity) => ({
          _id: String(entity._id),
          name: entity.name,
          count: countMap.get(String(entity._id)) || 0,
        }))
        .sort((a, b) => b.count - a.count);
    };

    // Process lookup for each entity type
    const [sports, ranks, countries] = await Promise.all([
      // Process sports with lookup
      this.athleteModel.aggregate([
        { $match: { sport: { $exists: true, $ne: null } } },
        { $group: { _id: '$sport', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'sports',
            localField: '_id',
            foreignField: '_id',
            as: 'details',
          },
        },
        { $unwind: { path: '$details', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            name: '$details.name',
            count: 1,
          },
        },
      ]),

      // Process ranks with lookup
      this.athleteModel.aggregate([
        { $match: { rank: { $exists: true, $ne: null } } },
        { $group: { _id: '$rank', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'ranks',
            localField: '_id',
            foreignField: '_id',
            as: 'details',
          },
        },
        { $unwind: { path: '$details', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            name: '$details.name',
            count: 1,
          },
        },
      ]),

      // Process countries with lookup
      this.athleteModel.aggregate([
        { $match: { country: { $exists: true, $ne: null } } },
        { $group: { _id: '$country', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'countries',
            localField: '_id',
            foreignField: '_id',
            as: 'details',
          },
        },
        { $unwind: { path: '$details', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            name: '$details.name',
            count: 1,
          },
        },
      ]),
    ]);

    // Add missing entities with zero counts
    const completeSports = processEntityCounts(
      allSports.map((s) => ({ _id: s._id, name: s.name })),
      sports,
    );

    const completeRanks = processEntityCounts(
      allRanks.map((r) => ({ _id: r._id, name: r.name })),
      ranks,
    );

    const completeCountries = processEntityCounts(
      allCountries.map((c) => ({ _id: c._id, name: c.name })),
      countries,
    );

    // Ensure all age ranges are present
    const ageRanges = results[0].age || [];
    const defaultAgeRanges = ['16-18', '18-20', '20-25', '25-30', '30-40'];
    const ageRangeMap = new Map(ageRanges.map((r) => [r.name, r.count]));

    const completeAgeRanges = defaultAgeRanges.map((name) => ({
      name,
      count: ageRangeMap.get(name) || 0,
    }));

    // Ensure all gender options are present
    const genderCounts = results[0].gender || [];
    const defaultGenders = ['male', 'female'];
    const genderMap = new Map(genderCounts.map((g) => [g.name, g.count]));

    const completeGenderCounts = defaultGenders.map((name) => ({
      name,
      count: genderMap.get(name) || 0,
    }));

    return {
      sports: completeSports,
      ranks: completeRanks,
      countries: completeCountries,
      age: completeAgeRanges,
      gender: completeGenderCounts,
    };
  }
  async findOne(id: string): Promise<any> {
    // First get the athlete with all the populated fields
    const athlete = await this.athleteModel
      .findById(id)
      .populate('sport')
      .populate('rank')
      .populate('category')
      .populate('country')
      .populate('stockInfo')
      .populate('socialMedia.media')
      .populate('signatureItems');

    if (!athlete) {
      throw new NotFoundException(`Athlete with ID ${id} not found`);
    }

    // Calculate investors count
    const investorStocksCount = await this.athleteModel.db
      .collection('investorstocks')
      .countDocuments({
        athlete: new mongoose.Types.ObjectId(id),
        stockType: 'buying',
      });

    const athleteData = this.athleteModel.schema.methods.toObjectLocalizedOnly(
      athlete,
      I18nContext.current().lang,
    );

    athleteData.campaign.investorsCount = investorStocksCount;

    // Add the investor stocks to the athlete object
    return athleteData;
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
      'socialMedia',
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
  async findById(id: string, options?: { select?: any; populate?: any }) {
    let query = this.athleteModel.findById(id);

    if (options?.select) {
      query = query.select(options.select);
    }

    if (options?.populate) {
      query = query.populate(options.populate);
    }

    const athlete = await query.lean();
    if (!athlete) throw new NotFoundException('Athlete not found');
    return athlete;
  }


}
