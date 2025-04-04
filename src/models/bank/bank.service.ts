import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Bank } from './bank.schema';
import { CreateBankDto } from './dtos/create-bank.dto';
import { AthleteService } from '../athlete/athlete.service';

@Injectable()
export class BankService {
  constructor(
    @InjectModel(Bank.name) private bankModel: Model<Bank>,
    private readonly athleteService: AthleteService,
  ) {}

  async create(createBankDto: CreateBankDto): Promise<Bank> {
    await this.athleteService.findOne(createBankDto.athlete);
    return await this.bankModel.create(createBankDto);
  }

  async findByAthlete(athleteId: string): Promise<Bank> {
    return await this.bankModel
      .findOne({ athlete: athleteId })
      .populate('athlete');
  }
}
