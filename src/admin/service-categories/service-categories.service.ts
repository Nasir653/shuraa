// src/admin/service-categories/service-categories.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { ServiceCategoriesRepository } from './service-categories.repository';
import { CreateServiceCategoryDto } from './dto/create-service-category.dto';
import { UpdateServiceCategoryDto } from './dto/update-service-category.dto';
import { QueryServiceCategoryDto } from './dto/query-service-category.dto';

@Injectable()
export class ServiceCategoriesService {
  constructor(
    private readonly categoriesRepository: ServiceCategoriesRepository,
  ) { }


  async create(
    createCategoryDto: CreateServiceCategoryDto,
    adminId: string, // ← Add this parameter
  ) {
    const existingByName = await this.categoriesRepository.findByName(
      createCategoryDto.name,
    );

    if (existingByName) {
      throw new ConflictException(
        `Category with name "${createCategoryDto.name}" already exists`,
      );
    }

    const slug =
      createCategoryDto.slug || this.generateSlug(createCategoryDto.name);

    const existingBySlug = await this.categoriesRepository.findBySlug(slug);
    if (existingBySlug) {
      throw new ConflictException(`Category with slug "${slug}" already exists`);
    }

    const categoryData: any = {
      name: createCategoryDto.name,
      description: createCategoryDto.description,
      icon: createCategoryDto.icon,
      slug,
      isActive: createCategoryDto.isActive ?? true,
      createdBy: { connect: { id: adminId } },
      updatedBy: { connect: { id: adminId } },
    };

    const category = await this.categoriesRepository.create(categoryData);

    return {
      success: true,
      message: 'Category created successfully',
      data: category,
    };
  }


  async findAll(query: QueryServiceCategoryDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { description: { contains: query.search } },
      ];
    }

    const [categories, total] = await Promise.all([
      this.categoriesRepository.findAll({
        skip,
        take: limit,
        where,
      }),
      this.categoriesRepository.count(where),
    ]);

    return {
      success: true,
      data: categories,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }


  async findOne(id: string) {
    const category = await this.categoriesRepository.findOne(id);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return {
      success: true,
      data: category,
    };
  }


  async update(
    id: string,
    updateCategoryDto: UpdateServiceCategoryDto,
    adminId: string,
  ) {
    await this.findOne(id);

    if (updateCategoryDto.name) {
      const existingByName = await this.categoriesRepository.findByName(
        updateCategoryDto.name,
      );
      if (existingByName && existingByName.id !== id) {
        throw new ConflictException('Category with this name already exists');
      }
    }

    if (updateCategoryDto.slug) {
      const existingBySlug = await this.categoriesRepository.findBySlug(
        updateCategoryDto.slug,
      );
      if (existingBySlug && existingBySlug.id !== id) {
        throw new ConflictException('Category with this slug already exists');
      }
    }

    const updateData: any = {
      ...updateCategoryDto,
      updatedBy: { connect: { id: adminId } },
    };

    const category = await this.categoriesRepository.update(id, updateData);

    return {
      success: true,
      message: 'Category updated successfully',
      data: category,
    };
  }


  async remove(id: string, adminId: string) {
    await this.findOne(id);

    await this.categoriesRepository.softDelete(id, adminId);

    return {
      success: true,
      message: 'Category deleted successfully',
    };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
}
