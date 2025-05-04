import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { IUser } from 'src/shared/interfaces/User.interface';
import { InvestorService } from '../investor/investor.service';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<CreateUserDto>,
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

  async findOne(email: string) {
    return await this.userModel.findOne({ email });
  }

  update(id: number, updateUserDto) {
    return `This action updates a #${id} user`;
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
}
