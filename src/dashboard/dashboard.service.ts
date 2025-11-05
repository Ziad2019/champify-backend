import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Athlete } from '../models/athlete/athlete.schema';
import { User } from '../models/user/user.schema';
import { Sport } from '../models/sport/sport.schema';
import { InvestorStock } from '../models/investor-stock/investor-stock.schema';
import { SignatureItems } from '../models/signature-items/signature-items.schema';
import { Stock } from '../models/stock/stock.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Athlete.name) private readonly athleteModel: Model<Athlete>,
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Sport.name) private readonly sportModel: Model<Sport>,
    @InjectModel(InvestorStock.name)
    private readonly investorStockModel: Model<InvestorStock>,
    @InjectModel(SignatureItems.name)
    private readonly sigItemModel: Model<SignatureItems>,
    @InjectModel(Stock.name) private readonly stockModel: Model<Stock>,
  ) {}

  async getNewAthletes(month: number, year: number, query: any = {}) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const result: any = await (this.athleteModel as any).paginate(
      { createdAt: { $gte: start, $lt: end } },
      { page, limit, sort: '-createdAt', lean: false },
    );
    return result;
  }

  async getNewInvestors(month: number, year: number, query: any = {}) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const result: any = await (this.userModel as any).paginate(
      { type: 'investor', createdAt: { $gte: start, $lt: end } },
      { page, limit, sort: '-createdAt', lean: false },
    );
    return result;
  }

  async getMoneyRaised() {
    // Sum soldQuantity * priceUsd per athlete
    const stocks = await this.stockModel
      .find({}, { athlete: 1, priceUsd: 1, soldQuantity: 1 })
      .lean();
    const map = new Map<string, number>();
    for (const s of stocks) {
      const key = String((s as any).athlete);
      const amount = (s as any).priceUsd * ((s as any).soldQuantity || 0);
      map.set(key, (map.get(key) || 0) + amount);
    }
    const athletes = await this.athleteModel
      .find({ _id: { $in: Array.from(map.keys()).map((id) => new Types.ObjectId(id)) } })
      .select('name_en name_ar')
      .lean();
    const nameMap = new Map(athletes.map((a: any) => [String(a._id), a.name_en || a.name_ar]));
    return {
      data: Array.from(map.entries()).map(([athleteId, amount]) => ({
        athleteId,
        athleteName: nameMap.get(athleteId) || athleteId,
        amount,
      })),
    };
  }

  async getTopInvestors(limit = 10) {
    // Sum ownedQuantity for selling/buying? Use investor-stock buying as contribution proxy
    const agg = await this.investorStockModel.aggregate([
      { $match: { stockType: 'buying' } },
      {
        $group: {
          _id: '$investor',
          totalAmount: { $sum: '$ownedQuantity' },
        },
      },
      { $sort: { totalAmount: -1 } },
      { $limit: limit },
    ]);
    return {
      data: agg.map((r) => ({
        investorId: String(r._id),
        investorName: String(r._id),
        totalAmount: r.totalAmount,
      })),
    };
  }

  async getAthleteTree() {
    const result = await this.athleteModel.aggregate([
      {
        $lookup: {
          from: 'sports',
          localField: 'sport.id',
          foreignField: '_id',
          as: 'sportDoc',
        },
      },
      { $unwind: { path: '$sportDoc', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$sportDoc.name',
          count: { $sum: 1 },
        },
      },
      { $project: { _id: 0, sport: '$_id', count: 1 } },
      { $sort: { count: -1 } },
    ]);
    return { data: result };
  }

  async getSignatureItemsStats() {
    const items = await this.sigItemModel
      .find({}, { athlete: 1, price: 1, availableQuantity: 1, soldQuantity: 1 })
      .lean();
    const grouped = new Map<string, { itemsSold: number; totalValue: number }>();
    for (const it of items) {
      const athleteId = String((it as any).athlete);
      const sold = Number((it as any).soldQuantity || 0);
      const price = Number((it as any).price || 0);
      const g = grouped.get(athleteId) || { itemsSold: 0, totalValue: 0 };
      g.itemsSold += sold;
      g.totalValue += sold * price;
      grouped.set(athleteId, g);
    }
    const athletes = await this.athleteModel
      .find({ _id: { $in: Array.from(grouped.keys()).map((id) => new Types.ObjectId(id)) } })
      .select('name_en name_ar')
      .lean();
    const nameMap = new Map(athletes.map((a: any) => [String(a._id), a.name_en || a.name_ar]));
    return {
      data: Array.from(grouped.entries()).map(([athleteId, s]) => ({
        athleteId,
        athleteName: nameMap.get(athleteId) || athleteId,
        itemsSold: s.itemsSold,
        totalValue: s.totalValue,
      })),
    };
  }

  async getCampaignInfo() {
    const stocks = await this.stockModel
      .find({}, { athlete: 1, availableQuantity: 1, soldQuantity: 1 })
      .lean();
    const grouped = new Map<string, { totalCards: number; cardsLeft: number }>();
    for (const s of stocks) {
      const athleteId = String((s as any).athlete);
      const total = Number((s as any).availableQuantity || 0) + Number((s as any).soldQuantity || 0);
      const left = Number((s as any).availableQuantity || 0);
      const g = grouped.get(athleteId) || { totalCards: 0, cardsLeft: 0 };
      g.totalCards += total;
      g.cardsLeft += left;
      grouped.set(athleteId, g);
    }
    const athletes = await this.athleteModel
      .find({ _id: { $in: Array.from(grouped.keys()).map((id) => new Types.ObjectId(id)) } })
      .select('name_en name_ar')
      .lean();
    const nameMap = new Map(athletes.map((a: any) => [String(a._id), a.name_en || a.name_ar]));
    return {
      data: Array.from(grouped.entries()).map(([athleteId, s]) => ({
        athleteId,
        athleteName: nameMap.get(athleteId) || athleteId,
        totalCards: s.totalCards,
        cardsLeft: s.cardsLeft,
      })),
    };
  }

  async getTopPerformers(limit = 10) {
    const athletes = await this.athleteModel
      .find()
      .select('name_en name_ar sports_and_achievements social_media_followers')
      .lean();
    const scored = athletes.map((a: any) => ({
      athleteId: String(a._id),
      athleteName: a.name_en || a.name_ar,
      trophies: Number(a?.sports_and_achievements?.number_of_titles || 0),
      matchesWon: Number(a?.sports_and_achievements?.wins || 0),
      socialMediaGrowth: Array.isArray(a?.social_media_followers)
        ? a.social_media_followers.reduce((acc: number, e: any) => acc + Number(e.count || 0), 0)
        : 0,
    }));
    scored.sort((a, b) => b.trophies - a.trophies || b.matchesWon - a.matchesWon || b.socialMediaGrowth - a.socialMediaGrowth);
    return { data: scored.slice(0, limit) };
  }

  async getOverview() {
    const [athletes, investors, items, stocks] = await Promise.all([
      this.athleteModel.estimatedDocumentCount(),
      this.userModel.countDocuments({ type: 'investor' } as any),
      this.sigItemModel.estimatedDocumentCount(),
      this.stockModel.estimatedDocumentCount(),
    ]);
    return { data: { athletes, investors, signatureItems: items, stockEntries: stocks } };
  }
}



