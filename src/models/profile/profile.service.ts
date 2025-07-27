import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../user/user.schema';
import { Model } from 'mongoose';
import { IUser } from '../user/interfaces/user.interface';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
    constructor(
        @InjectModel(User.name) private userModel: Model<User>,
    ) { }
    async findOne(id: string) : Promise<{ personalInfo: IUser }> {
        const personalInfo = await this.getUserProfileInfo(id);
        return { personalInfo };
    }
    private async getUserProfileInfo(id: string): Promise<IUser> {
        const user = await this.userModel.findById(id).exec();
        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        const userProfile: any = user.toObject();
        const personalInfo: IUser = {
            name: userProfile.name,
            email: userProfile.email,
            bio: userProfile.bio,
        };

        return personalInfo;
    }
    async update(id: string, updateProfileDto: UpdateProfileDto): Promise<{ personalInfo: IUser }> {
        const user = await this.userModel.findById(id).exec();
        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }
        user.name = updateProfileDto.fullname ? updateProfileDto.fullname : user.name;
        user.email = updateProfileDto.email ? updateProfileDto.email : user.email;
        user.bio = updateProfileDto.bio ? updateProfileDto.bio : user.bio;
        await user.save();

        const personalInfo: IUser = {
            name: user.name,
            email: user.email,
            bio: user.bio,
        };

        return { personalInfo };
    }
}
