// src/api/packages/packages.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class PackagesRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(data: Prisma.PackageCreateInput) {
        return this.prisma.package.create({
            data,
        });
    }

    async findAll(params?: {
        skip?: number;
        take?: number;
        where?: Prisma.PackageWhereInput;
        orderBy?: Prisma.PackageOrderByWithRelationInput;
    }) {
        const { skip, take, where, orderBy } = params || {};

        return this.prisma.package.findMany({
            skip,
            take,
            where: {
                ...where,
                deletedAt: null,
            },
            orderBy: orderBy,
        });
    }

    async findOne(id: string) {
        return this.prisma.package.findFirst({
            where: {
                id,
                deletedAt: null,
            },
        });
    }

    async update(id: string, data: Prisma.PackageUpdateInput) {
        return this.prisma.package.update({
            where: { id },
            data: {
                ...data,
                updatedAt: new Date(),
            },
        });
    }

    async softDelete(id: string, deletedBy: string) {
        return this.prisma.package.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                updatedBy: {
                    connect: { id: deletedBy },
                },
            },
        });
    }

    async count(where?: Prisma.PackageWhereInput): Promise<number> {
        return this.prisma.package.count({
            where: {
                ...where,
                deletedAt: null,
            },
        });
    }

    async getHomepagePackages() {
        return this.prisma.package.findMany({
            where: {
                showOnHomepage: true,
                isActive: true,
                deletedAt: null,
            },
            orderBy: [
                { mostPopular: 'desc' },

            ],
        });
    }

    async exists(where: Prisma.PackageWhereInput): Promise<boolean> {
        const count = await this.prisma.package.count({
            where: {
                ...where,
                deletedAt: null,
            },
        });
        return count > 0;
    }
}
