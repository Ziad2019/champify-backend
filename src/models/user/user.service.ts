import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './user.schema';
import { InvestorService } from '../investor/investor.service';
import { IUser } from './interfaces/user.interface';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly investorSerivce: InvestorService,
  ) {}

  async create(userData: any): Promise<User> {
    const newUser = await this.userModel.create(userData);
    if (newUser.type == 'investor') {
      await this.investorSerivce.create({ _id: newUser._id.toString() });
    }
    return newUser;
  }

  async findAll(): Promise<IUser[]> {
    return await this.userModel.find();
  }

  async findInvestors(): Promise<IUser[]> {
    return await this.userModel.find({ type: 'investor' });
  }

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

    return result;
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async update(id: string, updateUserDto: any): Promise<User | null> {
    // First check if the user exists
    const userExists = await this.userModel.findById(id).exec();
    if (!userExists) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Then perform the update
    return this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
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

  addToOwnedStocks(userId: string, athleteId: string) {
    return this.userModel.findByIdAndUpdate(
      userId,
      { $addToSet: { ownedStocks: athleteId } },
      { new: true },
    );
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
