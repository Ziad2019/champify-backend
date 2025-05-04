import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { IUser } from 'src/shared/interfaces/User.interface';
import { InvestorService } from '../investor/investor.service';

@Injectable()
export class UserService {
  constructor(
<<<<<<< HEAD
    @InjectModel(User.name) private userModel: Model<User>,
  ) { }
=======
    @InjectModel(User.name) private userModel: Model<CreateUserDto>,
    private readonly investorSerivce: InvestorService,
  ) {}
>>>>>>> 3491645b970d5d4ac38d9cb67d54f285a8f87a68

  async create(userData: any): Promise<User> {
    const newUser = await this.userModel.create(userData);
    if (newUser.type == 'investor') {
      await this.investorSerivce.create({ _id: newUser._id.toString() });
    }
    return newUser;
  }

<<<<<<< HEAD
  async findAll(): Promise<User[]> {
    return this.userModel.find()
      .populate('sports')
      .populate('countries')
      .exec();
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id)
      .populate('sports')
      .populate('countries')
      .exec();
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  findOne(email: string) {
    return this.userModel.findOne({ email })
      .populate('sports')
      .populate('countries');
=======
  async findAll(): Promise<IUser[]> {
    return await this.userModel.find();
  }

  async findOne(email: string) {
    return await this.userModel.findOne({ email });
>>>>>>> 3491645b970d5d4ac38d9cb67d54f285a8f87a68
  }

  async update(id: string, updateUserDto: any): Promise<User | null> {
    // First check if the user exists
    const userExists = await this.userModel.findById(id).exec();
    if (!userExists) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    
    // Then perform the update
    return this.userModel.findByIdAndUpdate(
      id, 
      updateUserDto,
      { new: true }
    ).exec();
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  async findByEmail(email: string): Promise<User | null> {
<<<<<<< HEAD
    return this.userModel.findOne({ email })
      .populate('sports')
      .populate('countries')
      .exec();
  }

  async findOneBy(args: any): Promise<User | null> {
    return this.userModel.findOne({ ...args })
      .populate('sports')
      .populate('countries')
      .exec();
=======
    return await this.userModel.findOne({ email });
  }

  async findOneBy(args: any): Promise<User | null> {
    return await this.userModel.findOne({ ...args });
>>>>>>> 3491645b970d5d4ac38d9cb67d54f285a8f87a68
  }

  // If you need to include the password (e.g., for authentication), you must explicitly select it
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return await this.userModel.findOne({ email }).select('+password');
  }

  async updateOneByEmail(email: string, updateData: any): Promise<User | null> {
    return this.userModel.findOneAndUpdate(
      { email },
      updateData,
      { 
        new: true,  // Return the updated document
        upsert: false // Don't create a new document if not found
      }
    )
    .populate('sports')
    .populate('countries')
    .exec();
  }

  async updateOneById(id: string, updateData: any): Promise<User | null> {
    return this.userModel.findByIdAndUpdate(
      id,
      updateData,
      { 
        new: true,  // Return the updated document
        upsert: false  // Don't create a new document if not found
      }
    )
    .populate('sports')
    .populate('countries')
    .exec();
  }
}
