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
// import { APIFeatures } from 'src/shared/utils/api-features.utils';
import { SignatureItemsService } from '../signature-items/signature-items.service';
import { isMongoId } from 'class-validator';
import { StockService } from '../stock/stock.service';
import { Sport } from '../sport/sport.schema';
import { Rank as LeagueModel } from '../ranks/rank.schema';
import { Country } from '../country/country.schema';
import { TimeUtils } from 'src/shared/utils/time.utils';
import { I18nContext } from 'nestjs-i18n';

@Injectable()
export class AthleteService {
  constructor(
    @InjectModel(Athlete.name) private athleteModel: Model<Athlete>,
    @InjectModel(Sport.name) private sportModel: Model<Sport>,
    @InjectModel(LeagueModel.name) private rankModel: Model<LeagueModel>,
    @InjectModel(Country.name) private countryModel: Model<Country>,
    private readonly signatureItemsService: SignatureItemsService,
    private readonly stockService: StockService,
  ) {}



  async create(dto: CreateAthleteDto): Promise<Athlete> {
  console.log('Creating athlete — DTO:', JSON.stringify(dto, null, 2));
  try {
    console.log('Creating athlete — DTO keys:', Object.keys(dto));
  } catch (_e) {
    console.log('Creating athlete — DTO log skipped');
  }

  this.parseJsonFields(dto as any);
  console.log('After parseJsonFields — sport:', (dto as any).sport);

  const { signature_items, stockInfo, ...data } = dto as any;
  console.log('Prepared data before create:', JSON.stringify(data, null, 2));
  let promisedSignatureItems, promisedStockInfo;

  if (data.dateOfBirth) {
    const dob = new Date(data.dateOfBirth);
    const now = new Date();
    let age = now.getFullYear() - dob.getFullYear();
    const m = now.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
    data.general_info = data.general_info || {};
    data.general_info.age = age;
  }

  if (data.general_info) {
    data.club_en = data.general_info.club_name_en || null;
    data.club_ar = data.general_info.club_name_ar || null;
  }

  if (data.sports_and_achievements) {
    data.atp =
      data.sports_and_achievements.atpItfRanking ??
      data.sports_and_achievements.atp ??
      data.sports_and_achievements.national_ranking ??
      null;
  }

  data.bio = data.bio_en || data.bio_ar || null;

  if (Array.isArray(data.live_campaign) && data.live_campaign.length > 0) {
    const firstCampaign = data.live_campaign[0];
    data.start_date = firstCampaign.start_date || null;

    if (firstCampaign.bio && !data.bio) {
      data.bio = firstCampaign.bio;
    }
  }
  

  const athlete = await this.athleteModel.create(data);
  console.log('Athlete created with _id:', athlete?._id?.toString?.());

  if (Array.isArray(signature_items) && signature_items.length) {
    const areIds = signature_items.every((it: any) => typeof it === 'string');
    if (areIds) {
      athlete.signature_items = signature_items as any;
    } else {
      promisedSignatureItems = this.signatureItemsService.handleAthleteItems(
        signature_items,
        athlete._id.toString(),
      );
    }
  }

  if (stockInfo) {
    promisedStockInfo = this.stockService.create({
      ...stockInfo,
      athlete: athlete._id.toString(),
    });
  }

  let sigItems: any;
  let stock: any;
  if (promisedSignatureItems) {
    sigItems = await promisedSignatureItems;
    if (Array.isArray(sigItems) && sigItems.length) {
      athlete.signature_items = sigItems.map(
        (d: any) => d?._id?.toString?.() ?? d?._id ?? d,
      );
    }
  }

  if (promisedStockInfo) {
    stock = await promisedStockInfo;
    if (stock?._id) athlete.stockInfo = stock._id.toString();
  }

  await athlete.save();
  console.log('Athlete saved with signature_items:', athlete.signature_items);

  // populate stock info for response
  if (athlete.stockInfo) {
    await athlete.populate({
      path: 'stockInfo',
      select: 'priceUsd availableQuantity',
    });
  }

  return athlete;
}

  async findAll(query: any) {
    await this.checkRefrenceValues(query);
    const preparedQuery = TimeUtils.prepareAgeFilters(query);

    // Handle combined search functionality
    const searchConditions = [];

    // Handle text search for both English and Arabic names
    if (preparedQuery.search) {
      const searchFilter = preparedQuery.search;
      delete preparedQuery.search;

      // Search both English and Arabic name fields
      searchConditions.push({
        $or: [
          { 'name_en.en': { $regex: searchFilter, $options: 'i' } },
          { name_en: { $regex: searchFilter, $options: 'i' } },
          { 'name_ar.ar': { $regex: searchFilter, $options: 'i' } },
          { name_ar: { $regex: searchFilter, $options: 'i' } },
        ],
      });
    }

    // Handle sport search by name
    if (preparedQuery.sportName) {
      const sportName = preparedQuery.sportName;
      delete preparedQuery.sportName;

      // Find sports that match the search term
      const matchingSports = await this.sportModel
        .find({
          name: { $regex: sportName, $options: 'i' },
        })
        .select('_id');

      const sportIds = matchingSports.map((sportDoc) => sportDoc._id);
      if (sportIds.length > 0) {
        searchConditions.push({ sport: { $in: sportIds } });
      } else {
        // If no sports match, ensure no results are returned
        searchConditions.push({ sport: null });
      }
    }

    // Handle rank search by name
    if (preparedQuery.rankName) {
      const rankName = preparedQuery.rankName;
      delete preparedQuery.rankName;

      // Find ranks that match the search term
      const matchingRanks = await this.rankModel
        .find({
          name: { $regex: rankName, $options: 'i' },
        })
        .select('_id');

      const rankIds = matchingRanks.map((rankDoc) => rankDoc._id);
      if (rankIds.length > 0) {
        searchConditions.push({ rank: { $in: rankIds } });
      } else {
        // If no ranks match, ensure no results are returned
        searchConditions.push({ rank: null });
      }
    }

    // Combine all search conditions with AND logic
    // Extract pagination/sort params so they don't leak into the Mongo filter
    const {
      page: pageParam,
      limit: limitParam,
      sort: sortParam,
      ...restFilters
    } = preparedQuery;

    const queryFilter: any = { ...restFilters };
    if (searchConditions.length > 0) {
      queryFilter.$and = searchConditions;
    }

    // Build paginate options
    const page = Number(pageParam) || 1;
    const limit = Number(limitParam) || 10;
    const sort = sortParam
      ? preparedQuery.sort.split(',').join(' ')
      : '-createdAt';

    const options: any = {
      select: {
        name_en: 1,
        name_ar: 1,
        rank: 1,
        // category removed
        sport: 1,
        image: 1,
        'generalInfo.photo': 1,
        'sportAndAchievements.atpItfRanking': 1,
        'sportAndAchievements.rankings': 1,
        stockInfo: 1,
      },
      populate: [
        { path: 'sport.id', select: 'name name_en name_ar logo' },
        {
          path: 'rank country',
          select: 'name name_en name_ar logo flag',
        },
        { path: 'stockInfo', select: 'priceUsd availableQuantity' },
      ],
      page,
      limit,
      sort,
      lean: false,
    };

    const result: any = await (this.athleteModel as any).paginate(
      queryFilter,
      options,
    );

    const localizedDocs =
      this.athleteModel.schema.methods.toObjectLocalizedOnly(
        result.docs,
        I18nContext.current().lang,
      );
    const formattedDocs = localizedDocs.map((ath) => ({
  id: ath._id,
  name: ath.name_en || ath.name_ar,
  photo: ath.image,
  sport: ath.sport?.id?.name_en || ath.sport?.id?.name_ar,
  rank: ath.rank?.name_en || ath.rank?.name_ar,
  country: ath.country?.name_en || ath.country?.name_ar,
  flag: ath.country?.flag,
  priceUsd: ath.stockInfo?.priceUsd,
}));
    // const data = localizedDocs.map((ath) => ({
    //   ...ath,
    //   rankingSummary: this.buildRankingSummary(ath),
    // }));

    return {
      ...result,
      docs: formattedDocs,
    };
  }

  async getCategoryCounts(filters: any = {}) {
    // Build the same filter conditions as in findAll method
    const preparedQuery = TimeUtils.prepareAgeFilters(filters);
    const searchConditions = [];

    // Handle text search for both English and Arabic names
    if (preparedQuery.search) {
      const searchFilter = preparedQuery.search;
      delete preparedQuery.search;

      searchConditions.push({
        $or: [
          { 'name_en.en': { $regex: searchFilter, $options: 'i' } },
          { name_en: { $regex: searchFilter, $options: 'i' } },
          { 'name_ar.ar': { $regex: searchFilter, $options: 'i' } },
          { name_ar: { $regex: searchFilter, $options: 'i' } },
        ],
      });
    }

    // Handle sport search by name
    if (preparedQuery.sportName) {
      const sportName = preparedQuery.sportName;
      delete preparedQuery.sportName;

      const matchingSports = await this.sportModel
        .find({
          name: { $regex: sportName, $options: 'i' },
        })
        .select('_id');

      const sportIds = matchingSports.map((sportDoc) => sportDoc._id);
      if (sportIds.length > 0) {
        searchConditions.push({ sport: { $in: sportIds } });
      } else {
        searchConditions.push({ sport: null });
      }
    }

    // Handle rank search by name
    if (preparedQuery.rankName) {
      const rankName = preparedQuery.rankName;
      delete preparedQuery.rankName;

      const matchingRanks = await this.rankModel
        .find({
          name: { $regex: rankName, $options: 'i' },
        })
        .select('_id');

      const rankIds = matchingRanks.map((rankDoc) => rankDoc._id);
      if (rankIds.length > 0) {
        searchConditions.push({ rank: { $in: rankIds } });
      } else {
        searchConditions.push({ rank: null });
      }
    }

    // Combine all search conditions with AND logic
    let matchStage: any = {};
    if (searchConditions.length > 0) {
      matchStage = { $and: searchConditions };
    }

    // Apply additional filters from preparedQuery (like direct ID filters)
    if (Object.keys(preparedQuery).length > 0) {
      if (matchStage.$and) {
        matchStage.$and.push(preparedQuery);
      } else {
        matchStage = preparedQuery;
      }
    }

    // Get all possible values for reference models
    const [allSports, allRanks, allCountries] = await Promise.all([
      this.sportModel.find().lean(),
      this.rankModel.find().lean(),
      this.countryModel.find().lean(),
    ]);

    // Create helper function to add filters to pipeline
    const addFilters = (pipeline: any[]) => {
      if (Object.keys(matchStage).length > 0) {
        return [{ $match: matchStage }, ...pipeline];
      }
      return pipeline;
    };

    // Single aggregation with multiple facets
    const results = await this.athleteModel.aggregate([
      {
        $facet: {
          // Sports facet
          sports: addFilters([
            { $match: { sport: { $exists: true, $ne: null } } },
            { $group: { _id: '$sport', count: { $sum: 1 } } },
          ]),

          // Ranks facet
          ranks: addFilters([
            { $match: { rank: { $exists: true, $ne: null } } },
            { $group: { _id: '$rank', count: { $sum: 1 } } },
          ]),

          // Countries facet
          countries: addFilters([
            { $match: { country: { $exists: true, $ne: null } } },
            { $group: { _id: '$country', count: { $sum: 1 } } },
          ]),

          // Age ranges facet
          age: addFilters([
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
          ]),

          // Gender facet
          gender: addFilters([
            { $match: { gender: { $exists: true, $ne: null } } },
            { $group: { _id: '$gender', count: { $sum: 1 } } },
            { $project: { name: '$_id', count: 1, _id: 0 } },
          ]),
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

    // Process lookup for each entity type with filters
    const [sports, ranks, countries] = await Promise.all([
      // Process sports with lookup
      this.athleteModel.aggregate(
        addFilters([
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
      ),

      // Process ranks with lookup
      this.athleteModel.aggregate(
        addFilters([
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
      ),

      // Process countries with lookup
      this.athleteModel.aggregate(
        addFilters([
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
      ),
    ]);

    // Add missing entities with zero counts
    const completeSports = processEntityCounts(
      allSports.map((s) => ({ _id: s._id, name: s.name_en || s.name_ar })),
      sports,
    );

    const completeRanks = processEntityCounts(
      allRanks.map((r) => ({ _id: r._id, name: r.name_en || r.name_ar })),
      ranks,
    );

    const completeCountries = processEntityCounts(
      allCountries.map((c) => ({ _id: c._id, name: c.name_en || c.name_ar })),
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
      .populate({
        path: 'sport.id',
        select: 'name name_en name_ar logo',
      })
      .populate('rank')
      .populate('country')
      .populate({ path: 'stockInfo', select: 'priceUsd availableQuantity' })
      .populate('sponsors')
      .populate('social_media_followers.social_media_id')
      .populate('titles_history.title_id')
      .populate({
        path: 'signature_items',
        model: 'SignatureItems',
        select: 'name price photo availableQuantity',
      });

    if (!athlete) {
      throw new NotFoundException(`Athlete with ID ${id} not found`);
    }

    // Calculate investors count
    const _investorStocksCount = await this.athleteModel.db
      .collection('investorstocks')
      .countDocuments({
        athlete: new mongoose.Types.ObjectId(id),
        stockType: 'buying',
      });

    const athleteData = this.athleteModel.schema.methods.toObjectLocalizedOnly(
      athlete,
      I18nContext.current().lang,
    );

    // Add ranking summary pairing sport definitions with athlete values
    // athleteData.rankingSummary = this.buildRankingSummary(athleteData);
    // Remap social_media_followers: social_media_id -> social_media
    if (Array.isArray(athleteData?.social_media_followers)) {
      athleteData.social_media_followers =
        athleteData.social_media_followers.map((entry: any) => {
          const { social_media_id, ...rest } = entry || {};
          return { ...rest, social_media: social_media_id };
        });
    }
    // Remap titles_history: title_id -> title
    if (Array.isArray(athleteData?.titles_history)) {
      athleteData.titles_history = athleteData.titles_history.map(
        (entry: any) => {
          const { title_id, ...rest } = entry || {};
          return { ...rest, title: title_id };
        },
      );
    }
    // Flatten embedded sport structure: sport.id -> top-level fields; ranks[].id -> flattened
    try {
      if (athleteData?.sport?.id) {
        const sportDoc: any = athleteData.sport.id;
        const ranks: any[] = Array.isArray(athleteData.sport.ranks)
          ? athleteData.sport.ranks
          : [];
        const flattenedRanks = ranks.map((entry: any) => {
          const rankDoc: any = entry?.id;
          return rankDoc && typeof rankDoc === 'object'
            ? {
                _id: rankDoc._id,
                name_en: rankDoc.name_en,
                name_ar: rankDoc.name_ar,
                value: entry?.value ?? null,
              }
            : { _id: entry?.id, value: entry?.value ?? null };
        });
        athleteData.sport = {
          _id: sportDoc?._id ?? athleteData.sport.id,
          name: sportDoc?.name,
          name_en: sportDoc?.name_en,
          name_ar: sportDoc?.name_ar,
          logo: sportDoc?.logo,
          ranks: flattenedRanks,
        } as any;
      }
    } catch (_err) {
      // ignore shaping errors
    }
    // Add the investor stocks to the athlete object
    return athleteData;
  }

  private buildRankingSummary(_athlete: any) {
    const sportSystems: any[] = [];
    const athleteEntries: any[] = [];

    const summary: any[] = [];

    // Map systems from sport with any athlete values
    for (const sys of sportSystems) {
      const matched = athleteEntries.find((e: any) => {
        const systemMatches =
          e.system &&
          sys.system &&
          e.system.toLowerCase() === sys.system.toLowerCase();
        const weightMatches = sys.weightClass
          ? e.weightClass === sys.weightClass
          : true;
        const divisionMatches = sys.division
          ? e.division === sys.division
          : true;
        return systemMatches && weightMatches && divisionMatches;
      });

      summary.push({
        system: sys.system,
        organization: sys.organization,
        division: sys.division,
        weightClass: sys.weightClass,
        notes: sys.notes,
        value: matched?.value ?? null,
      });
    }

    // Include any extra athlete systems not defined on sport
    for (const e of athleteEntries) {
      const alreadyCovered = summary.some((s) => {
        const systemMatches =
          s.system &&
          e.system &&
          s.system.toLowerCase() === e.system.toLowerCase();
        const weightMatches = s.weightClass
          ? s.weightClass === e.weightClass
          : !e.weightClass;
        const divisionMatches = s.division
          ? s.division === e.division
          : !e.division;
        return systemMatches && weightMatches && divisionMatches;
      });
      if (!alreadyCovered) {
        summary.push({
          system: e.system,
          organization: e.organization,
          division: e.division,
          weightClass: e.weightClass,
          notes: e.notes,
          value: e.value ?? null,
        });
      }
    }

    // rankings removed

    return summary;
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

    const { sponsors, ...otherFields } = data;
    const updateOperation: any = { ...otherFields };

    const arrayUpdates: any = {};
    if (sponsors?.length) arrayUpdates.sponsors = { $each: sponsors };
    // articles removed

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

  async remove(id: string): Promise<{ deleted: boolean }> {
    const result = await this.athleteModel.findByIdAndDelete(id);

    if (!result) {
      throw new NotFoundException(`Athlete with id ${id} not found`);
    }

    return { deleted: true };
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
    // Use loose typing during query building to avoid TS union complexity
    let query: any = this.athleteModel.findById(id);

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

  private parseJsonFields(dto: any) {
    // List of fields that might come as JSON strings from form-data
    const jsonFields = [
      'generalInfo',
      'sportAndAchievements',
      'charitable',
      'live_campaign',
      'bankingInfo',
      'socialMedia',
    ];

    jsonFields.forEach((field) => {
      if (dto[field] && typeof dto[field] === 'string') {
        try {
          dto[field] = JSON.parse(dto[field]);
          console.log(`Parsed ${field}:`, dto[field]);
        } catch (_err) {
          console.warn(`Failed to parse ${field} as JSON:`, dto[field]);
        }
      }
    });

    // Special-case: rankings may arrive as a JSON string at dto.sportAndAchievements.rankings
    if (
      dto.sportAndAchievements &&
      typeof dto.sportAndAchievements.rankings === 'string'
    ) {
      try {
        dto.sportAndAchievements.rankings = JSON.parse(
          dto.sportAndAchievements.rankings,
        );
      } catch (_err) {
        console.warn(
          'Failed to parse sportAndAchievements.rankings as JSON:',
          dto.sportAndAchievements.rankings,
        );
      }
    }

    // Handle bracket-notation field sent as text: 'sportAndAchievements[rankings]'
    if (typeof dto['sportAndAchievements[rankings]'] === 'string') {
      try {
        const parsed = JSON.parse(dto['sportAndAchievements[rankings]']);
        dto.sportAndAchievements = dto.sportAndAchievements || {};
        dto.sportAndAchievements.rankings = parsed;
        delete dto['sportAndAchievements[rankings]'];
      } catch (_err) {
        console.warn(
          "Failed to parse field 'sportAndAchievements[rankings]' as JSON:",
          dto['sportAndAchievements[rankings]'],
        );
      }
    }

    // Normalize rankings shape to an array of objects
    if (dto.sportAndAchievements) {
      const rankings = dto.sportAndAchievements.rankings;
      if (typeof rankings === 'string') {
        try {
          dto.sportAndAchievements.rankings = JSON.parse(rankings);
        } catch (_err) {
          // leave as is; validator will complain
        }
      }
      // If a single object was provided, wrap into array
      if (
        dto.sportAndAchievements.rankings &&
        !Array.isArray(dto.sportAndAchievements.rankings)
      ) {
        dto.sportAndAchievements.rankings = [dto.sportAndAchievements.rankings];
      }
      // If array contains stringified entries, parse each
      if (Array.isArray(dto.sportAndAchievements.rankings)) {
        dto.sportAndAchievements.rankings =
          dto.sportAndAchievements.rankings.map((entry: any) => {
            if (typeof entry === 'string') {
              try {
                return JSON.parse(entry);
              } catch (_err) {
                return entry; // let validator handle bad entry
              }
            }
            return entry;
          });
      }
    }

    // Shapes supported:
    // - sport[ranks][i][ranking_id] / sport[ranks][i][value]
    // - sport[ranks] as JSON stringified array of objects
    const ranksArray: any[] = [];
    // Collect bracket notation entries
    Object.keys(dto).forEach((key) => {
      const match = key.match(
        /^sport\[ranks\]\[(\d+)\]\[(ranking_id|value)\]$/,
      );
      if (match) {
        const index = Number(match[1]);
        const field = match[2];
        ranksArray[index] = ranksArray[index] || {};
        ranksArray[index][field] = dto[key];
        delete dto[key];
      }
    });
    // Parse JSON array if present
    if (typeof dto['sport[ranks]'] === 'string') {
      try {
        const parsed = JSON.parse(dto['sport[ranks]']);
        if (Array.isArray(parsed)) {
          parsed.forEach((e: any, i: number) => {
            ranksArray[i] = ranksArray[i] || {};
            ranksArray[i].ranking_id = e?.ranking_id ?? e?.rank_id ?? e?._id;
            ranksArray[i].value = e?.value;
          });
        }
        delete dto['sport[ranks]'];
      } catch (_err) {
        // ignore
      }
    }

    // Bracket notation for sport id: sport[id]
    if (typeof dto['sport[id]'] === 'string') {
      dto.sport = dto['sport[id]'];
      delete dto['sport[id]'];
    }

    // Normalize signature_items sent as signature_items[] or signature_items[n]
    const signatureItemsCollected: any[] = [];
    // signature_items[] may arrive as a single value or array
    if (dto['signature_items[]']) {
      const raw = dto['signature_items[]'];
      if (Array.isArray(raw)) signatureItemsCollected.push(...raw);
      else signatureItemsCollected.push(raw);
      delete dto['signature_items[]'];
    }
    // Collect numbered entries signature_items[0], signature_items[1], ...
    Object.keys(dto).forEach((key) => {
      const m = key.match(/^signature_items\[(\d+)\]$/);
      if (m) {
        const idx = Number(m[1]);
        signatureItemsCollected[idx] = dto[key];
        delete dto[key];
      }
    });
    // If we collected any, set dto.signature_items as an array of strings
    if (signatureItemsCollected.length) {
      dto.signature_items = signatureItemsCollected
        .filter((v) => v != null && v !== '')
        .map((v) => String(v));
    }
  }
}
