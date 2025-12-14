import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './user.schema';
import { InvestorService } from '../investor/investor.service';
import { IUser } from './interfaces/user.interface';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly investorSerivce: InvestorService,
     private readonly i18n: I18nService, // Inject I18nService Constructor
  ) {}

// create a new user and if type is investor, create an investor profile too
  async create(userData: any): Promise<User> {
    const existing = await this.userModel.findOne({ email: userData.email });
    if (existing) {
      throw new ConflictException(await this.i18n.t('user.emailExists'));
    }

    const newUser = await this.userModel.create(userData);

    if (newUser.type === 'investor') {
      await this.investorSerivce.create({ _id: newUser._id.toString() });
    }

    (newUser as any)._message = await this.i18n.t('user.created');

    return newUser;
  }
// find all users with pagination
  async findAll(query: any): Promise<any> {
    const users = await this.userModel.find();
    if (!users.length) {
      throw new NotFoundException(await this.i18n.t('user.noneFound'));
    }
    const page = Math.max(1, Number(query?.page) || 1);
    const limit = Math.min(Math.max(1, Number(query?.limit) || 10), 100);
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';
      const allUser= await (this.userModel as any).paginate(
      {},
      { page, limit, sort, lean: false },
    );
  
    return allUser
}
// find all investors without pagination
  async findInvestors(): Promise<IUser[]> {
        const investors = await this.userModel.find({ type: 'investor' });
    if (!investors.length) {
      throw new NotFoundException(await this.i18n.t('user.noInvestors'));
    }
    return await this.userModel.find({ type: 'investor' });
  }
// find all investors with pagination
  async findInvestorsPaginated(query: any) {
    const page = Math.max(1, Number(query?.page) || 1);
    const limit = Math.min(Math.max(1, Number(query?.limit) || 10), 100);
    const sort = query?.sort
      ? String(query.sort).split(',').join(' ')
      : '-createdAt';

    const result: any = await (this.userModel as any).paginate(
      { type: 'investor' },
      { page, limit, sort, lean: false },
    );
        if (!result.docs?.length) {
      throw new NotFoundException(await this.i18n.t('user.noInvestors'));
    }

    result.message = await this.i18n.t('user.investorsLoaded');
    return result;
  }
// find one user by id
  async findOne(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) {
      const msg = await this.i18n.t('user.notFound');
      throw new NotFoundException(msg.replace('{{args.id}}', id));
    }
    return user;
  }
  
// update user
  async update(id: string, updateUserDto: any): Promise<User | null> {
    const userExists = await this.userModel.findById(id).exec();
    if (!userExists) {
      const msg = await this.i18n.t('user.notFound');
      throw new NotFoundException(msg.replace('{{args.id}}', id));
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();

    if (!updatedUser) {
      throw new BadRequestException(await this.i18n.t('user.updateFailed'));
    }

    (updatedUser as any)._message = await this.i18n.t('user.updated');
    return updatedUser;
  }

// delete user by id
  async remove(id: string): Promise<string> {
    const user = await this.userModel.findById(id);
    if (!user) {
      const msg = await this.i18n.t('user.notFound');
      throw new NotFoundException(msg.replace('{{args.id}}', id));
    }
    await user.deleteOne();
    return await this.i18n.t('user.deleted');
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userModel.findOne({ email });
  }

  async findOneBy(args: any): Promise<User | null> {
    return await this.userModel.findOne({ ...args });
  }

  // If you need to include the password (e.g., for authentication), you must explicitly select it
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return await this.userModel.findOne({ email }).select('+password');
  }

  async updateOneByEmail(email: string, updateData: any): Promise<User | null> {
    return this.userModel
      .findOneAndUpdate({ email }, updateData, {
        new: true, // Return the updated document
        upsert: false, // Don't create a new document if not found
      })
      .populate('sports')
      .populate('countries')
      .exec();
  }

  async updateOneById(id: string, updateData: any): Promise<User | null> {
    return this.userModel
      .findByIdAndUpdate(id, updateData, {
        new: true, // Return the updated document
        upsert: false, // Don't create a new document if not found
      })
      .populate('sports')
      .populate('countries')
      .exec();
  }

  buyAthleteCard(userId: string, athleteId: string) {
    console.log('Adding to cart:', userId, athleteId);

    // Make sure we're using the simple ID string, not a complex object
    if (typeof userId !== 'string') {
      console.error('Invalid userId type:', typeof userId);
      throw new Error('userId must be a string');
    }

    return this.userModel.findByIdAndUpdate(
      userId, // Use userId directly as a string
      { $addToSet: { cart: athleteId } },
      { new: true },
    );
  }
// add to owned stocks
  async addToOwnedStocks(userId: string, athleteId: string) {
    const updated = await this.userModel.findByIdAndUpdate(
      userId,
      { $addToSet: { ownedStocks: athleteId } },
      { new: true },
    );

    if (!updated) {
      const msg = await this.i18n.t('user.notFound');
      throw new NotFoundException(msg.replace('{{args.id}}', userId));
    }

    (updated as any)._message = await this.i18n.t('user.athletePurchased');
    return updated;
  }

  getOwnedStocks(userId: string) {
    console.log(userId);
    return this.userModel
      .findById(userId)
      .select('ownedStocks')
      .populate({
        path: 'ownedStocks',
        select:
          'name_en name_ar rank category sport generalInfo.photo sportAndAchievements.atpItfRanking sportAndAchievements.rankings stockInfo',
        populate: [
          { path: 'sport', select: 'name logo' },
          { path: 'rank', select: 'name logo' },
          { path: 'category', select: 'name' },
          { path: 'stockInfo', select: 'priceUsd' },
        ],
      });
  }
}
