// src/api/services/services.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { ServicesRepository } from './services.repository';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { QueryServiceDto } from './dto/query-service.dto';

@Injectable()
export class ServicesService {
  constructor(private readonly servicesRepository: ServicesRepository) {}

  async create(createServiceDto: CreateServiceDto, createdBy?: string) {
    const existingService = await this.servicesRepository.findByTitle(
      createServiceDto.title,
    );

    if (existingService) {
      throw new ConflictException(
        `Service with title "${createServiceDto.title}" already exists`,
      );
    }

    const serviceData: any = {
      icon: createServiceDto.icon,
      title: createServiceDto.title,
      subtitle: createServiceDto.subtitle,
      description: createServiceDto.description,
      href: createServiceDto.href,
      price: createServiceDto.price || 0,
      isActive: createServiceDto.isActive ?? true,
    };

    // ✅ Use repository method to validate category
    if (createServiceDto.categoryId) {
      const categoryExists = await this.servicesRepository.categoryExists(
        createServiceDto.categoryId,
      );

      if (!categoryExists) {
        throw new BadRequestException(
          `Category with id "${createServiceDto.categoryId}" not found`,
        );
      }

      serviceData.category = {
        connect: { id: createServiceDto.categoryId },
      };
    }

    if (createdBy) {
      serviceData.createdBy = {
        connect: { id: createdBy },
      };
      serviceData.updatedBy = {
        connect: { id: createdBy },
      };
    }

    const service = await this.servicesRepository.create(serviceData);

    return {
      success: true,
      message: 'Service created successfully',
      data: this.formatService(service),
    };
  }

  async findAll(query: QueryServiceDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.isActive !== undefined) {
      where.isActive =
        typeof query.isActive === 'string'
          ? query.isActive === 'true'
          : query.isActive;
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { subtitle: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [services, total] = await Promise.all([
      this.servicesRepository.findAll({
        skip,
        take: limit,
        where,
        orderBy: { createdAt: 'asc' },
      }),
      this.servicesRepository.count(where),
    ]);

    return {
      success: true,
      data: services.map((service) => this.formatService(service)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const service = await this.servicesRepository.findOne(id);

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return {
      success: true,
      data: this.formatService(service),
    };
  }

  async getActiveServices() {
    const services = await this.servicesRepository.getActiveServices();

    return {
      success: true,
      data: services.map((service) => this.formatService(service)),
    };
  }

  async getServicesByCategory(categoryId: string) {
    const services = await this.servicesRepository.getServicesByCategory(
      categoryId,
    );

    return {
      success: true,
      data: services.map((service) => this.formatService(service)),
    };
  }

  async update(
    id: string,
    updateServiceDto: UpdateServiceDto,
    updatedBy?: string,
  ) {
    await this.findOne(id);

    if (updateServiceDto.title) {
      const existingService = await this.servicesRepository.findByTitle(
        updateServiceDto.title,
      );
      if (existingService && existingService.id !== id) {
        throw new ConflictException('Service with this title already exists');
      }
    }

    const updateData: any = { ...updateServiceDto };

    // ✅ Use repository method to validate category during update
    if (updateServiceDto.categoryId !== undefined) {
      if (updateServiceDto.categoryId === null) {
        updateData.category = { disconnect: true };
      } else {
        const categoryExists = await this.servicesRepository.categoryExists(
          updateServiceDto.categoryId,
        );

        if (!categoryExists) {
          throw new BadRequestException(
            `Category with id "${updateServiceDto.categoryId}" not found`,
          );
        }

        updateData.category = {
          connect: { id: updateServiceDto.categoryId },
        };
      }
    }

    if (updatedBy) {
      updateData.updatedBy = {
        connect: { id: updatedBy },
      };
    }

    const service = await this.servicesRepository.update(id, updateData);

    return {
      success: true,
      message: 'Service updated successfully',
      data: this.formatService(service),
    };
  }

  async remove(id: string, deletedBy?: string) {
    await this.findOne(id);

    await this.servicesRepository.softDelete(id, deletedBy || '');

    return {
      success: true,
      message: 'Service deleted successfully',
    };
  }

  private formatService(service: any) {
    return {
      id: service.id,
      icon: service.icon,
      title: service.title,
      subtitle: service.subtitle,
      desc: service.description,
      href: service.href,
      price: Number(service.price),
      isActive: service.isActive,
      category: service.category
        ? {
            id: service.category.id,
            name: service.category.name,
            slug: service.category.slug,
            icon: service.category.icon,
          }
        : null,
      createdAt: service.createdAt,
      updatedAt: service.updatedAt,
      createdBy: service.createdById,
      updatedBy: service.updatedById,
    };
  }
}
