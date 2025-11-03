// src/admin/users/users.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { Prisma, User } from '@prisma/client';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({
      data,
      include: {
        role: true,
        userDetails: true,
      },
    });
  }

  async findAll(params?: {
    skip?: number;
    take?: number;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params || {};

    return this.prisma.user.findMany({
      skip,
      take,
      where: {
        ...where,
        deletedAt: null,
      },
      orderBy,
      select: {
        id: true,
        email: true,
        phone: true,
        phoneCountryCode: true,
        emiratesId: true,
        firstName: true,
        lastName: true,
        status: true,
        isEmailVerified: true,
        mfaEnabled: true,
        source: true,
        roleId: true,
        role: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        userDetails: {
          select: {
            id: true,
            address: true,
            country: true,
            city: true,
            state: true,
            pinCode: true,
            notes: true,
            extraDetails: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        phone: true,
        phoneCountryCode: true,
        emiratesId: true,
        firstName: true,
        lastName: true,
        status: true,
        isEmailVerified: true,
        mfaEnabled: true,
        source: true,
        roleId: true,
        role: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        userDetails: {
          select: {
            id: true,
            address: true,
            country: true,
            city: true,
            state: true,
            pinCode: true,
            notes: true,
            extraDetails: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        sessions: {
          where: { status: 'ACTIVE' },
          orderBy: { lastActivityAt: 'desc' },
          take: 5,
          select: {
            id: true,
            deviceName: true,
            deviceType: true,
            browser: true,
            os: true,
            ipAddress: true,
            location: true,
            lastActivityAt: true,
            expiresAt: true,
            createdAt: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: {
        email,
        deletedAt: null,
      },
      include: {
        role: true,
      },
    });
  }

  async findByPhone(phone: string) {
    return this.prisma.user.findFirst({
      where: {
        phone,
        deletedAt: null,
      },
      include: {
        role: true,
      },
    });
  }

  async findByEmiratesId(emiratesId: string) {
    return this.prisma.user.findFirst({
      where: {
        emiratesId,
        deletedAt: null,
      },
      include: {
        role: true,
      },
    });
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        role: true,
        userDetails: true,
      },
    });
  }

  async softDelete(id: string, deletedBy: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: {
          connect: { id: deletedBy },
        },
        status: 'DELETED',
      },
    });
  }

  async hardDelete(id: string) {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  async count(where?: Prisma.UserWhereInput): Promise<number> {
    return this.prisma.user.count({
      where: {
        ...where,
        deletedAt: null,
      },
    });
  }

  async updateStatus(id: string, status: string) {
    return this.prisma.user.update({
      where: { id },
      data: {
        status: status as any,
        updatedAt: new Date(),
      },
      include: {
        role: true,
      },
    });
  }

  async exists(where: Prisma.UserWhereInput): Promise<boolean> {
    const count = await this.prisma.user.count({
      where: {
        ...where,
        deletedAt: null,
      },
    });
    return count > 0;
  }

  // ✅ FIXED: Only get role permissions (removed userPermissions)
  async getUserPermissions(userId: string): Promise<string[]> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            rolePermissions: {
              where: {
                permission: {
                  deletedAt: null,
                },
              },
              include: {
                permission: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
       
      },
    });

    if (!user || !user.role) {
      return [];
    }

    // ✅ Only get permissions from role
    const permissions = user.role.rolePermissions
      .map((rp) => rp.permission.name)
      .filter(Boolean);

    return [...new Set(permissions)]; // Remove duplicates
  }
}
