// src/admin/service-categories/service-categories.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ServiceCategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.ServiceCategoryCreateInput) {
    return this.prisma.serviceCategory.create({
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async findAll(params?: {
    skip?: number;
    take?: number;
    where?: Prisma.ServiceCategoryWhereInput;
    orderBy?: Prisma.ServiceCategoryOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params || {};

    return this.prisma.serviceCategory.findMany({
      skip,
      take,
      where: {
        ...where,
        deletedAt: null,
      },
      include: {
        _count: {
          select: {
            services: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: orderBy || { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.serviceCategory.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        _count: {
          select: {
            services: true,
          },
        },
        services: {
          where: {
            deletedAt: null,
          },
          select: {
            id: true,
            title: true,
            subtitle: true,
            isActive: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        updatedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async findByName(name: string) {
    return this.prisma.serviceCategory.findFirst({
      where: {
        name,
        deletedAt: null,
      },
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.serviceCategory.findFirst({
      where: {
        slug,
        deletedAt: null,
      },
    });
  }

  async update(id: string, data: Prisma.ServiceCategoryUpdateInput) {
    return this.prisma.serviceCategory.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        updatedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async softDelete(id: string, deletedBy: string) {
    return this.prisma.serviceCategory.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: {
          connect: { id: deletedBy },
        },
      },
    });
  }

  async count(where?: Prisma.ServiceCategoryWhereInput): Promise<number> {
    return this.prisma.serviceCategory.count({
      where: {
        ...where,
        deletedAt: null,
      },
    });
  }

  async exists(where: Prisma.ServiceCategoryWhereInput): Promise<boolean> {
    const count = await this.prisma.serviceCategory.count({
      where: {
        ...where,
        deletedAt: null,
      },
    });
    return count > 0;
  }
}
