import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../models/user/user.schema';
import { AdminOperation } from './admin-operation.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(AdminOperation.name)
    private readonly opModel: Model<AdminOperation>,
  ) {}

  async createAdmin(body: { email: string; name: string; password: string }) {
    const exists = await this.userModel.findOne({ email: body.email });
    if (exists) throw new BadRequestException('Email already exists');
    const hashed = await bcrypt.hash(body.password, 10);
    const doc = await this.userModel.create({
      email: body.email,
      name: body.name,
      password: hashed,
      type: 'admin',
      role: 'admin',
    } as any);
    return {
      data: {
        id: doc._id.toString(),
        email: doc.email,
        name: doc.name,
        role: 'admin',
      },
    };
  }

  async listAdmins() {
    const admins = await this.userModel
      .find({ type: { $in: ['admin', 'supervisor'] } } as any)
      .select('email name type role createdAt')
      .lean();
    const data = admins.map((a: any) => ({
      id: a._id.toString(),
      email: a.email,
      name: a.name,
      role: a.role || a.type,
      createdAt: a.createdAt,
      lastLogin: a.lastLogin || null,
    }));
    return { data };
  }

  async updateRole(adminId: string, role: 'supervisor' | 'admin') {
    const updated = await this.userModel.findByIdAndUpdate(
      adminId,
      { $set: { role, type: role } },
      { new: true },
    );
    if (!updated) throw new BadRequestException('Admin not found');
    return {
      data: {
        id: updated._id.toString(),
        role: (updated as any).role || (updated as any).type,
      },
    };
  }

  async deleteAdmin(adminId: string) {
    const deleted = await this.userModel.findByIdAndDelete(adminId);
    if (!deleted) throw new BadRequestException('Admin not found');
    return { success: true };
  }

  async authorizeOperation(body: {
    operationId: string;
    adminId: string;
    authorizedBy: string;
  }) {
    const op = await this.opModel.findOneAndUpdate(
      { operationId: body.operationId },
      {
        $set: {
          status: 'authorized',
          authorizedBy: body.authorizedBy,
          authorizedAt: new Date(),
        },
      },
      { new: true, upsert: true },
    );
    return {
      data: {
        operationId: op.operationId,
        status: op.status,
        authorizedAt:
          op.authorizedAt?.toISOString?.() || new Date().toISOString(),
      },
    };
  }

  async getPendingOperations(query: any = {}) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const filter: any = { status: 'pending' };
    const result: any = await (this.opModel as any).paginate(filter, {
      page,
      limit,
      sort: '-createdAt',
      select: 'operationId adminId operationType createdAt',
      lean: false,
    });
    return result;
  }
}
