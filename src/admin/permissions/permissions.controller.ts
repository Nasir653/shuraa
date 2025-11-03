// src/admin/permissions/permissions.controller.ts
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { AssignPermissionsToRoleDto } from './dto/assign-permissions-to-role.dto';
import { RemovePermissionFromRoleDto } from './dto/remove-permission-from-role.dto';
@ApiTags('Admin - Permissions Management')
@Controller('admin/permissions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class PermissionsController {
  constructor(private readonly permissionService: PermissionsService) {}

  @Post()
  @RequirePermissions('permission.create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '[Admin] Create new permission' })
  @ApiResponse({ status: 201, description: 'Permission created successfully' })
  @ApiResponse({ status: 409, description: 'Permission already exists' })
  async createPermission(
    @Body() dto: CreatePermissionDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.permissionService.createPermission(dto, adminId);
  }

  @Get()
  @RequirePermissions('permission.view')
  @ApiOperation({ summary: '[Admin] Get all available permissions' })
  @ApiResponse({ status: 200, description: 'Permissions retrieved successfully' })
  async findAll() {
    return this.permissionService.findAll();
  }

  @Get(':id')
  @RequirePermissions('permission.view')
  @ApiOperation({ summary: '[Admin] Get permission by ID' })
  @ApiResponse({ status: 200, description: 'Permission retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async findOne(@Param('id') id: string) {
    return this.permissionService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('permission.update')
  @ApiOperation({ summary: '[Admin] Update permission' })
  @ApiResponse({ status: 200, description: 'Permission updated successfully' })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async updatePermission(
    @Param('id') id: string,
    @Body() dto: UpdatePermissionDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.permissionService.updatePermission(id, dto, adminId);
  }

  @Delete(':id')
  @RequirePermissions('permission.delete')
  @ApiOperation({ summary: '[Admin] Delete permission' })
  @ApiResponse({ status: 200, description: 'Permission deleted successfully' })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async deletePermission(@Param('id') id: string) {
    return this.permissionService.deletePermission(id);
  }



  @Get('role/:roleId')
  @RequirePermissions('permission.view')
  @ApiOperation({ summary: '[Admin] Get all permissions assigned to a role' })
  @ApiResponse({ status: 200, description: 'Role permissions retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async getRolePermissions(@Param('roleId') roleId: string) {
    return this.permissionService.getRolePermissions(roleId);
  }

  @Post('role/assign')
  @RequirePermissions('permission.assign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '[Admin] Assign permissions to role' })
  @ApiResponse({ status: 200, description: 'Permissions assigned to role successfully' })
  @ApiResponse({ status: 404, description: 'Role or permissions not found' })
  async assignPermissionsToRole(
    @Body() dto: AssignPermissionsToRoleDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.permissionService.assignPermissionsToRole(dto, adminId);
  }

  @Post('role/remove')
  @RequirePermissions('permission.revoke')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '[Admin] Remove permission from role' })
  @ApiResponse({ status: 200, description: 'Permission removed from role successfully' })
  @ApiResponse({ status: 404, description: 'Role or permission not found' })
  async removePermissionFromRole(
    @Body() dto: RemovePermissionFromRoleDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.permissionService.removePermissionFromRole(dto, adminId);
  }

  @Delete('role/:roleId/permission/:permissionId')
  @RequirePermissions('permission.revoke')
  @ApiOperation({ summary: '[Admin] Remove specific permission from role' })
  @ApiResponse({ status: 200, description: 'Permission removed from role' })
  async removeSpecificPermission(
    @Param('roleId') roleId: string,
    @Param('permissionId') permissionId: string,
  ) {
    return this.permissionService.removeSpecificPermission(roleId, permissionId);
  }


  @Get('user/:userId')
  @RequirePermissions('permission.view')
  @ApiOperation({ summary: '[Admin] Get all permissions for a user (from their role)' })
  @ApiResponse({ status: 200, description: 'User permissions retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserPermissions(@Param('userId') userId: string) {
    return this.permissionService.getUserPermissions(userId);
  }
}
