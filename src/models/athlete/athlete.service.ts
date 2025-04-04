import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { request } from 'https';
import { URL } from 'url';
import { Athlete } from './athlete.schema';
import { CreateAthleteDto } from './dtos/create-athlete.dto';
import { UpdateAthleteDto } from './dtos/update-athlete.dto';
import { CountryService } from '../country/country.service';
import { SportService } from '../sport/sport.service';
import { APIFeatures } from 'src/shared/utils/api-features.utils';
import { TimeUtils } from 'src/shared/utils/time.utils';

@Injectable()
export class AthleteService {
  private readonly platformConfig = {
    instagram: {
      host: process.env.INSTAGRAM_HOST,
      path: (username: string) => `/getprofile/${username}`,
      parser: (res: any) => res?.followers || 0,
    },
    tiktok: {
      host: process.env.TIKTOK_HOST,
      path: (username: string) => {
        const cleanUsername = username.startsWith('@') ? username.slice(1) : username;
        return `/api/user/info?uniqueId=${cleanUsername}`;
      },
      parser: (res: any) => res?.userInfo?.stats?.followerCount || 0,
    },
    x: {
      host: process.env.X_HOST,
      path: (username: string) => `/user?username=${username}`,
      parser: (res: any) =>
        res?.result?.data?.user?.result?.legacy?.followers_count || 0,
    },
  };

  constructor(
    @InjectModel(Athlete.name) private athleteModel: Model<Athlete>,
    private sportService: SportService,
    private countryService: CountryService,
  ) { }

  async create(dto: CreateAthleteDto): Promise<Athlete> {
    return await this.athleteModel.create(dto);
  }

  // Update the findAll method
  async findAll(query: any): Promise<Athlete[]> {
    // Count documents first for pagination
    const countDocuments = await this.athleteModel.countDocuments();

    // Resolve sport and country references
    if (query.sport) {
      query.sport = await this.sportService.getIdByName(query.sport);
    }
    if (query.country) {
      query.country = await this.countryService.getIdByName(query.country);
    }

    // Transform age filters to date filters
    const preparedQuery = TimeUtils.prepareAgeFilters(query);

    // Base query with proper field selection
    const baseQuery = this.athleteModel
      .find()
      .select({
        name: 1,
        rank: 1,
        category: 1,
        'generalInfo.photo': 1,
        'sportAndAchievements.atpItfRanking': 1,
        sport: 1,
      })
      .populate({
        path: 'sport',
        select: 'name',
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

      // Lookup banking info
      {
        $lookup: {
          from: 'bankinginfos',
          localField: 'bankingInfo',
          foreignField: '_id',
          as: 'bankingInfo',
        },
      },
      { $unwind: { path: '$bankingInfo', preserveNullAndEmptyArrays: true } },

      // Lookup campaigns
      {
        $lookup: {
          from: 'campaigns',
          localField: '_id',
          foreignField: 'athlete',
          as: 'campaigns',
        },
      },

      // Lookup items
      {
        $lookup: {
          from: 'items',
          localField: '_id',
          foreignField: 'athlete',
          as: 'items',
        },
      },

      // Lookup attachments
      {
        $lookup: {
          from: 'attachments',
          localField: '_id',
          foreignField: 'athlete',
          as: 'attachments',
        },
      },

      // Project to shape the final output
      {
        $project: {
          athlete: {
            _id: 1,
            generalInfo: '$generalInfo',
            sportAndAchievements: '$sportAndAchievements',
            socialMedia: '$socialMedia',
            sponsors: '$sponsors',
            sport: '$sport',
          },
          campaigns: 1,
          items: 1,
          attachments: 1,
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

    // Resolve references
    await this.resolveReferences(data);

    // Process social media accounts
    if (data.socialMedia?.length) {
      data.socialMedia = await this.processSocialMedia(data.socialMedia);
    }

    // Prepare update operations
    const { sponsors, socialMedia, articles, ...otherFields } = data;
    const nestedFields = ['generalInfo', 'sportAndAchievements', 'charitable'];
    const flattenedData = this.flattenUpdateObject(otherFields, nestedFields);

    // Build update operation
    const updateOps: any = { $set: flattenedData };

    // Add array fields if they exist
    if (sponsors?.length) updateOps.$push = { sponsors: { $each: sponsors } };
    if (socialMedia?.length)
      updateOps.$push = {
        ...updateOps.$push,
        socialMedia: { $each: socialMedia },
      };
    if (articles?.length)
      updateOps.$push = { ...updateOps.$push, articles: { $each: articles } };

    // Update and return
    const athlete = await this.athleteModel.findByIdAndUpdate(id, updateOps, {
      new: true,
    });
    if (!athlete) throw new NotFoundException('Athlete not found');
    return athlete;
  }

  private async fetchAPI(host: string, path: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const data: Buffer[] = [];

      const req = request(
        {
          method: 'GET',
          hostname: host,
          path,
          headers: {
            'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
            'X-RapidAPI-Host': host,
          },
        },
        (res) => {
          res.on('data', (chunk) => data.push(chunk));
          res.on('end', () => {
            try {
              const parsedData = JSON.parse(Buffer.concat(data).toString());
              resolve(parsedData);
            } catch (error) {
              resolve(null);
            }
          });
        }
      );

      req.on('error', (error) => {
        resolve(null); // Resolve with null instead of rejecting to avoid breaking the flow
      });

      // Set timeout to avoid hanging requests
      req.setTimeout(10000, () => {
        req.destroy();
        resolve(null);
      });

      req.end();
    });
  }
  private extractUsername(link: string): string {
    const url = new URL(link);
    return url.pathname.split('/').filter(Boolean).pop() || '';
  }

  private async resolveReferences(data: any): Promise<void> {
    if (data.sport)
      data.sport = await this.sportService.getIdByName(data.sport);
    if (data.country)
      data.country = await this.countryService.getIdByName(data.country);
  }

  private async processSocialMedia(accounts: any[]): Promise<any[]> {
    return Promise.all(
      accounts.map(async (account) => {
        // Normalize platform name to lowercase
        const platformName = account.name.toLowerCase();

        // Skip processing if the platform isn't supported
        if (!this.platformConfig[platformName]) {
          return account;
        }
        // Extract username from the link
        const username = this.extractUsername(account.link);
        if (!username) {
          return account;
        }

        const config = this.platformConfig[platformName];

        // Use existing followers if available, otherwise fetch from API
        let followers = account.followers;

        if (!followers) {
          const apiResponse = await this.fetchAPI(config.host, config.path(username));
          if (apiResponse) {
            followers = config.parser(apiResponse);
          } else {
          }
        }

        return {
          ...account,
          followers: followers || 0,
        };
      })
    );
  }

  private flattenUpdateObject(updateDto: any, nestedFields: string[]): any {
    return Object.entries(updateDto).reduce((acc, [key, value]) => {
      if (value === undefined) return acc;

      if (
        nestedFields.includes(key) &&
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value)
      ) {
        Object.entries(value).forEach(([nestedKey, nestedValue]) => {
          if (nestedValue !== undefined)
            acc[`${key}.${nestedKey}`] = nestedValue;
        });
      } else {
        acc[key] = value;
      }
      return acc;
    }, {});
  }
}
