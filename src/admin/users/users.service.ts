// src/admin/users/users.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(createUserDto: CreateUserDto, createdBy: string) {
    // Validate unique constraints
    await this.validateUniqueFields(createUserDto);

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Prepare user data with CORRECT RELATION SYNTAX
    const userData: any = {
      email: createUserDto.email,
      phone: createUserDto.phone,
      phoneCountryCode: createUserDto.phoneCountryCode,
      emiratesId: createUserDto.emiratesId,
      password: hashedPassword,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      status: createUserDto.status || 'PENDING',
      source: createUserDto.source || 'ADMIN_CREATED',
      isEmailVerified: createUserDto.isEmailVerified || false,
      mfaEnabled: false,
      // ❌ WRONG: createdById: createdBy,
      // ❌ WRONG: updatedById: createdBy,
      // ✅ CORRECT: Use relation connect syntax
      createdBy: {
        connect: { id: createdBy },
      },
      updatedBy: {
        connect: { id: createdBy },
      },
    };

    // Connect role if provided
    if (createUserDto.roleId) {
      userData.role = {
        connect: { id: createUserDto.roleId },
      };
    }

    // Create user details if provided
    if (createUserDto.userDetails) {
      userData.userDetails = {
        create: {
          ...createUserDto.userDetails,
          createdBy: createdBy, // For UserDetails, this is a scalar field
          updatedBy: createdBy,
        },
      };
    }

    const user = await this.usersRepository.create(userData);

    // Remove password from response
    const { password, ...userWithoutPassword } = user as any;
    return {
      success: true,
      message: 'User created successfully',
      data: userWithoutPassword,
    };
  }

  async findAll(query: QueryUserDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = Number(page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.roleId) {
      where.roleId = query.roleId;
    }

    if (query.isEmailVerified !== undefined) {
      where.isEmailVerified = query.isEmailVerified === 'true';
    }

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search } },
        { emiratesId: { contains: query.search } },
      ];
    }

    // Execute queries in parallel
    const [users, total] = await Promise.all([
      this.usersRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { createdAt: 'desc' },
      }),
      this.usersRepository.count(where),
    ]);

    return {
      success: true,
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    };
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne(id);
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Get user permissions
    const permissions = await this.usersRepository.getUserPermissions(id);

    return {
      success: true,
      data: {
        ...user,
        permissions,
      },
    };
  }

  async update(id: string, updateUserDto: UpdateUserDto, updatedBy: string) {
    // Check if user exists
    await this.findOne(id);

    // Validate unique constraints (excluding current user)
    await this.validateUniqueFields(updateUserDto, id);

    const updateData: any = {
      // ✅ CORRECT: Use relation connect syntax
      updatedBy: {
        connect: { id: updatedBy },
      },
    };

    // Update basic fields
    if (updateUserDto.email !== undefined) updateData.email = updateUserDto.email;
    if (updateUserDto.phone !== undefined) updateData.phone = updateUserDto.phone;
    if (updateUserDto.phoneCountryCode !== undefined) updateData.phoneCountryCode = updateUserDto.phoneCountryCode;
    if (updateUserDto.emiratesId !== undefined) updateData.emiratesId = updateUserDto.emiratesId;
    if (updateUserDto.firstName !== undefined) updateData.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName !== undefined) updateData.lastName = updateUserDto.lastName;
    if (updateUserDto.status !== undefined) updateData.status = updateUserDto.status;
    if (updateUserDto.isEmailVerified !== undefined) updateData.isEmailVerified = updateUserDto.isEmailVerified;

    // Hash password if being updated
    if (updateUserDto.password) {
      updateData.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    // Update role
    if (updateUserDto.roleId) {
      updateData.role = {
        connect: { id: updateUserDto.roleId },
      };
    }

    // Update user details
    if (updateUserDto.userDetails) {
      updateData.userDetails = {
        upsert: {
          create: {
            ...updateUserDto.userDetails,
            createdBy: updatedBy, // Scalar field for UserDetails
            updatedBy: updatedBy,
          },
          update: {
            ...updateUserDto.userDetails,
            updatedBy: updatedBy,
          },
        },
      };
    }

    const user = await this.usersRepository.update(id, updateData);

    // Remove password from response
    const { password, ...userWithoutPassword } = user as any;
    return {
      success: true,
      message: 'User updated successfully',
      data: userWithoutPassword,
    };
  }

  async remove(id: string, deletedBy: string) {
    await this.findOne(id);
    
    const user = await this.usersRepository.softDelete(id, deletedBy);
    
    return {
      success: true,
      message: 'User deleted successfully',
      data: { id: user.id },
    };
  }

  async hardDelete(id: string) {
    await this.findOne(id);
    
    const user = await this.usersRepository.hardDelete(id);
    
    return {
      success: true,
      message: 'User permanently deleted',
      data: { id: user.id },
    };
  }

  async updateStatus(id: string, status: string, updatedBy: string) {
    await this.findOne(id);

    const validStatuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING', 'LOCKED', 'DELETED'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(
        `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      );
    }

    const user = await this.usersRepository.updateStatus(id, status);

    return {
      success: true,
      message: 'User status updated successfully',
      data: {
        id: user.id,
        status: user.status,
      },
    };
  }

  private async validateUniqueFields(
    dto: CreateUserDto | UpdateUserDto,
    excludeUserId?: string,
  ) {
    if (dto.email) {
      const existingUser = await this.usersRepository.findByEmail(dto.email);
      if (existingUser && existingUser.id !== excludeUserId) {
        throw new ConflictException('User with this email already exists');
      }
    }

    if (dto.phone) {
      const existingUser = await this.usersRepository.findByPhone(dto.phone);
      if (existingUser && existingUser.id !== excludeUserId) {
        throw new ConflictException('User with this phone number already exists');
      }
    }

    if (dto.emiratesId) {
      const existingUser = await this.usersRepository.findByEmiratesId(dto.emiratesId);
      if (existingUser && existingUser.id !== excludeUserId) {
        throw new ConflictException('User with this Emirates ID already exists');
      }
    }
  }
}
