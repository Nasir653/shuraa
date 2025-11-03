// src/admin/users/users.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Admin - User Management')
@Controller('admin/users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @RequirePermissions('user.create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '[Admin] Create a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Missing permission' })
  @ApiResponse({ status: 409, description: 'Conflict - User already exists' })
  create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.usersService.create(createUserDto, adminId);
  }

  @Get()
  @RequirePermissions('user.view')
  @ApiOperation({ summary: '[Admin] Get all users with pagination and filters' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Missing permission' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING', 'LOCKED'] })
  @ApiQuery({ name: 'roleId', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  findAll(@Query() query: QueryUserDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('user.view')
  @ApiOperation({ summary: '[Admin] Get user by ID with permissions' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Missing permission' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('user.update')
  @ApiOperation({ summary: '[Admin] Update user by ID' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Missing permission' })
  @ApiResponse({ status: 409, description: 'Conflict - Duplicate email/phone/emiratesId' })
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.usersService.update(id, updateUserDto, adminId);
  }

  @Patch(':id/status')
  @RequirePermissions('user.update.status')
  @ApiOperation({ summary: '[Admin] Update user status' })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Missing permission' })
  @ApiResponse({ status: 400, description: 'Bad Request - Invalid status' })
  updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateStatusDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.usersService.updateStatus(id, updateStatusDto.status, adminId);
  }

  @Delete(':id')
  @RequirePermissions('user.delete')
  @ApiOperation({ summary: '[Admin] Soft delete user' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Missing permission' })
  remove(
    @Param('id') id: string,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.usersService.remove(id, adminId);
  }

  @Delete(':id/hard')
  @RequirePermissions('user.delete.permanent')
  @ApiOperation({ summary: '[Admin] Permanently delete user (irreversible)' })
  @ApiResponse({ status: 200, description: 'User permanently deleted' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Missing permission' })
  hardDelete(@Param('id') id: string) {
    return this.usersService.hardDelete(id);
  }
}
