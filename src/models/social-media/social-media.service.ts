import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { request } from 'https';
import { URL } from 'url';
import { SocialMedia } from './social-media.schema';
import { CreateSocialMediaDto } from './dtos/create-social-media.dto';
import { UpdateSocialMediaDto } from './dtos/update-social-media.dto';

@Injectable()
export class SocialMediaService {
  private readonly platformConfig = {
    instagram: {
      host: process.env.INSTAGRAM_HOST,
      path: (username: string) => `/getprofile/${username}`,
      parser: (res: any) => res?.followers || 0,
    },
    tiktok: {
      host: process.env.TIKTOK_HOST,
      path: (username: string) => {
        const cleanUsername = username.startsWith('@')
          ? username.slice(1)
          : username;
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
    @InjectModel(SocialMedia.name) private socialMediaModel: Model<SocialMedia>,
  ) {}

  async create(createDto: CreateSocialMediaDto): Promise<SocialMedia> {
    return await this.socialMediaModel.create(createDto);
  }

  async findAll(): Promise<SocialMedia[]> {
    return this.socialMediaModel.find();
  }

  async findOne(id: string): Promise<SocialMedia> {
    const socialMedia = await this.socialMediaModel.findById(id);
    if (!socialMedia) {
      throw new NotFoundException(
        `Social media account with ID ${id} not found`,
      );
    }
    return socialMedia;
  }

  async update(
    id: string,
    updateDto: UpdateSocialMediaDto,
  ): Promise<SocialMedia> {
    const processedAccount = await this.processSocialMediaAccount(updateDto);

    const updated = await this.socialMediaModel.findByIdAndUpdate(
      id,
      { processedAccount },
      { new: true },
    );

    if (!updated) {
      throw new NotFoundException(
        `Social media account with ID ${id} not found`,
      );
    }

    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.socialMediaModel.deleteOne({ _id: id });
    if (result.deletedCount === 0) {
      throw new NotFoundException(
        `Social media account with ID ${id} not found`,
      );
    }
  }

  async handleSocialMediaAccounts(socialMedias, athleteId: string) {
    const processPromises = socialMedias.map((account) =>
      this.processSocialMediaAccount(account),
    );
    const processedAccounts = await Promise.all(processPromises);
    const createPromises = processedAccounts.map((account) =>
      this.create({ ...account, athlete: athleteId }),
    );
    await Promise.all(createPromises);
  }

  async processSocialMediaAccount(
    account: CreateSocialMediaDto | UpdateSocialMediaDto,
  ): Promise<any> {
    // Normalize platform name to lowercase
    const platformName = account.platform?.toLowerCase();
    let followers = account.followers;
    // Return original if platform isn't supported or no link is provided
    if (
      followers ||
      !platformName ||
      !this.platformConfig[platformName] ||
      !account.link
    ) {
      return account;
    }

    // Extract username from the link
    const username = this.extractUsername(account.link);
    if (!username) {
      return account;
    }

    const config = this.platformConfig[platformName];

    // Use existing followers if available, otherwise fetch from API
    followers = account.followers;

    if (!followers || followers === 0) {
      const apiResponse = await this.fetchAPI(
        config.host,
        config.path(username),
      );
      if (apiResponse) {
        followers = config.parser(apiResponse);
      }
    }

    return {
      ...account,
      followers: followers || 0,
    };
  }

  private extractUsername(link: string): string {
    const url = new URL(link);
    return url.pathname.split('/').filter(Boolean).pop() || '';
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
            const parsedData = JSON.parse(Buffer.concat(data).toString());
            resolve(parsedData);
          });
        },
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
}
