// src/api/services/services.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ServicesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.ServiceCreateInput) {
    return this.prisma.service.create({
      data,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
          },
        },
      },
    });
  }

  async findAll(params?: {
    skip?: number;
    take?: number;
    where?: Prisma.ServiceWhereInput;
    orderBy?: Prisma.ServiceOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params || {};

    return this.prisma.service.findMany({
      skip,
      take,
      where: {
        ...where,
        deletedAt: null,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
          },
        },
      },
      orderBy: orderBy || { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.service.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
            description: true,
          },
        },
      },
    });
  }

  async findByTitle(title: string) {
    return this.prisma.service.findFirst({
      where: {
        title,
        deletedAt: null,
      },
    });
  }

  async update(id: string, data: Prisma.ServiceUpdateInput) {
    return this.prisma.service.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
          },
        },
      },
    });
  }

  async softDelete(id: string, deletedBy: string) {
    return this.prisma.service.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: {
          connect: { id: deletedBy },
        },
      },
    });
  }

  async count(where?: Prisma.ServiceWhereInput): Promise<number> {
    return this.prisma.service.count({
      where: {
        ...where,
        deletedAt: null,
      },
    });
  }

  async getActiveServices() {
    return this.prisma.service.findMany({
      where: {
        isActive: true,
        deletedAt: null,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getServicesByCategory(categoryId: string) {
    return this.prisma.service.findMany({
      where: {
        categoryId,
        isActive: true,
        deletedAt: null,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  // ✅ NEW: Check if category exists
  async categoryExists(categoryId: string): Promise<boolean> {
    const category = await this.prisma.serviceCategory.findUnique({
      where: { id: categoryId },
    });
    return !!category;
  }

  // ✅ NEW: Get category by ID (if needed for more details)
  async getCategoryById(categoryId: string) {
    return this.prisma.serviceCategory.findUnique({
      where: { id: categoryId },
    });
  }
}
