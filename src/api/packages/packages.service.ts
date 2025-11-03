// src/api/packages/packages.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PackagesRepository } from './packages.repository';
import { CreatePackageDto } from './dto/create-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { QueryPackageDto } from './dto/query-package.dto';

@Injectable()
export class PackagesService {
  constructor(private readonly packagesRepository: PackagesRepository) { }

  async create(createPackageDto: CreatePackageDto, createdBy?: string) {
    const packageData: any = {
      name: createPackageDto.name,
      price: createPackageDto.price,
      period: createPackageDto.period || 'year',
      description: createPackageDto.description,
      features: createPackageDto.features,
      buttonText: createPackageDto.buttonText || 'Get Started Today!',
      showOnHomepage: createPackageDto.showOnHomepage ?? true,
      mostPopular: createPackageDto.mostPopular ?? false,
      badge: createPackageDto.badge,
      isActive: createPackageDto.isActive ?? true,
      displayOrder: createPackageDto.displayOrder ?? 0,
    };

    if (createdBy) {
      packageData.createdBy = {
        connect: { id: createdBy },
      };
      packageData.updatedBy = {
        connect: { id: createdBy },
      };
    }

    const pkg = await this.packagesRepository.create(packageData);

    return {
      success: true,
      message: 'Package created successfully',
      data: this.formatPackage(pkg),
    };
  }

  async findAll(query: QueryPackageDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.showOnHomepage !== undefined) {

      where.showOnHomepage =
        typeof query.showOnHomepage === 'string'
          ? query.showOnHomepage === 'true'
          : query.showOnHomepage;
    }

    if (query.isActive !== undefined) {
      where.isActive =
        typeof query.isActive === 'string'
          ? query.isActive === 'true'
          : query.isActive;
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [packages, total] = await Promise.all([
      this.packagesRepository.findAll({
        skip,
        take: limit,
        where,
       
      }),
      this.packagesRepository.count(where),
    ]);

    return {
      success: true,
      data: packages.map((pkg) => this.formatPackage(pkg)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const pkg = await this.packagesRepository.findOne(id);

    if (!pkg) {
      throw new NotFoundException('Package not found');
    }

    return {
      success: true,
      data: this.formatPackage(pkg),
    };
  }

  async getHomepagePackages() {
    const packages = await this.packagesRepository.getHomepagePackages();

    return {
      success: true,
      data: packages.map((pkg) => this.formatPackage(pkg)),
    };
  }

  async update(id: string, updatePackageDto: UpdatePackageDto, updatedBy?: string) {
    await this.findOne(id);

    const updateData: any = { ...updatePackageDto };

    if (updatedBy) {
      updateData.updatedBy = {
        connect: { id: updatedBy },
      };
    }

    const pkg = await this.packagesRepository.update(id, updateData);

    return {
      success: true,
      message: 'Package updated successfully',
      data: this.formatPackage(pkg),
    };
  }

  async remove(id: string, deletedBy?: string) {
    await this.findOne(id);

    await this.packagesRepository.softDelete(id, deletedBy || '');

    return {
      success: true,
      message: 'Package deleted successfully',
    };
  }

  private formatPackage(pkg: any) {
    return {
      id: pkg.id,
      name: pkg.name,
      price: Number(pkg.price),
      period: pkg.period,
      description: pkg.description,
      features: pkg.features,
      button: pkg.buttonText,
      showOnHomepage: pkg.showOnHomepage,
      mostPopular: pkg.mostPopular,
      badge: pkg.badge,
      isActive: pkg.isActive,
      displayOrder: pkg.displayOrder,
      createdAt: pkg.createdAt,
      updatedAt: pkg.updatedAt,
      createdBy: pkg.createdById,
      updatedBy: pkg.updatedById,
    };
  }
}
