import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/guards/roles.guard';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Post('create-admin')
  @Roles('supervisor')
  createAdmin(@Body() body: { email: string; name: string; password: string }) {
    return this.service.createAdmin(body);
  }

  @Get('admins')
  @Roles('supervisor')
  listAdmins() {
    return this.service.listAdmins();
  }

  @Patch('admins/:adminId/role')
  @Roles('supervisor')
  updateRole(
    @Param('adminId') adminId: string,
    @Body() body: { role: 'supervisor' | 'admin' },
  ) {
    return this.service.updateRole(adminId, body.role);
  }

  @Delete('admins/:adminId')
  @Roles('supervisor')
  deleteAdmin(@Param('adminId') adminId: string) {
    return this.service.deleteAdmin(adminId);
  }

  @Post('authorize-operation')
  @Roles('supervisor')
  authorizeOperation(
    @Body() body: {
      operationId: string;
      adminId: string;
      authorizedBy: string;
    },
  ) {
    return this.service.authorizeOperation(body);
  }

  @Get('pending-operations')
  @Roles('supervisor')
  getPendingOperations(@Query() query: any) {
    return this.service.getPendingOperations(query);
  }
}
