import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { IUser } from 'src/shared/interfaces/User.interface';
import { AthleteService } from '../athlete/athlete.service';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<CreateUserDto>,
    private readonly athleteService: AthleteService,
  ) {}

  async create(userData: CreateUserDto): Promise<User> {
    const newUser = await this.userModel.create(userData);
    if (newUser.type == 'athlete') {
      await this.athleteService.create({ user: newUser._id.toString() });
    }
    return newUser;
  }

  async findAll(): Promise<IUser[]> {
    return this.userModel.find();
  }

  findOne(email: string) {
    return this.userModel.findOne({ email });
  }

  update(id: number, updateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findOneBy(args: any): Promise<User | null> {
    return this.userModel.findOne({ ...args }).exec();
  }

  // If you need to include the password (e.g., for authentication), you must explicitly select it
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).select('+password').exec();
  }
}
