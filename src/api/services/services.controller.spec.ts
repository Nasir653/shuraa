// src/api/services/services.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ServicesController } from './services.controller';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { QueryServiceDto } from './dto/query-service.dto';
import { PrismaService } from '../../prisma.service';
import { Reflector } from '@nestjs/core';

describe('ServicesController', () => {
  let controller: ServicesController;
  let service: ServicesService;

  const mockService = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    icon: 'ph:buildings',
    title: 'UAE Company Formation',
    subtitle: 'Business setup',
    desc: 'Set up mainland & free zone companies with full compliance.',
    href: '#uae-company-formation',
    isActive: true,
    createdAt: new Date('2025-10-28'),
    updatedAt: new Date('2025-10-28'),
  };

  const mockServiceResponse = {
    success: true,
    message: 'Service created successfully',
    data: mockService,
  };

  const mockServicesListResponse = {
    success: true,
    data: [mockService],
    meta: {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
  };

  const mockServicesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    getActiveServices: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  // ✅ Mock PrismaService
  const mockPrismaService = {
    role: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    // Add other Prisma models if needed
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ServicesController],
      providers: [
        {
          provide: ServicesService,
          useValue: mockServicesService,
        },
        // ✅ Add PrismaService mock
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        // ✅ Add Reflector
        Reflector,
      ],
    }).compile();

    controller = module.get<ServicesController>(ServicesController);
    service = module.get<ServicesService>(ServicesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new service', async () => {
      const createServiceDto: CreateServiceDto = {
        icon: 'ph:buildings',
        title: 'UAE Company Formation',
        subtitle: 'Business setup',
        description: 'Set up mainland & free zone companies with full compliance.',
        href: '#uae-company-formation',
        isActive: true,
      };
      const adminId = 'admin-id';

      mockServicesService.create.mockResolvedValue(mockServiceResponse);

      const result = await controller.create(createServiceDto, adminId);

      expect(result).toEqual(mockServiceResponse);
      expect(mockServicesService.create).toHaveBeenCalledWith(createServiceDto, adminId);
      expect(mockServicesService.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('findAll', () => {
    it('should return an array of services', async () => {
      const query: QueryServiceDto = {
        page: 1,
        limit: 10,
        isActive: true,
      };

      mockServicesService.findAll.mockResolvedValue(mockServicesListResponse);

      const result = await controller.findAll(query);

      expect(result).toEqual(mockServicesListResponse);
      expect(mockServicesService.findAll).toHaveBeenCalledWith(query);
      expect(mockServicesService.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return services with search filter', async () => {
      const query: QueryServiceDto = {
        page: 1,
        limit: 10,
        search: 'Company',
      };

      mockServicesService.findAll.mockResolvedValue(mockServicesListResponse);

      const result = await controller.findAll(query);

      expect(result).toEqual(mockServicesListResponse);
      expect(mockServicesService.findAll).toHaveBeenCalledWith(query);
    });
  });


  describe('findOne', () => {
    it('should return a single service', async () => {
      const serviceId = '123e4567-e89b-12d3-a456-426614174000';
      const mockSingleServiceResponse = {
        success: true,
        data: mockService,
      };

      mockServicesService.findOne.mockResolvedValue(mockSingleServiceResponse);

      const result = await controller.findOne(serviceId);

      expect(result).toEqual(mockSingleServiceResponse);
      expect(mockServicesService.findOne).toHaveBeenCalledWith(serviceId);
      expect(mockServicesService.findOne).toHaveBeenCalledTimes(1);
    });

    it('should throw error when service not found', async () => {
      const serviceId = 'non-existent-id';

      mockServicesService.findOne.mockRejectedValue(
        new Error('Service not found'),
      );

      await expect(controller.findOne(serviceId)).rejects.toThrow('Service not found');
      expect(mockServicesService.findOne).toHaveBeenCalledWith(serviceId);
    });
  });

  describe('update', () => {
    it('should update a service', async () => {
      const serviceId = '123e4567-e89b-12d3-a456-426614174000';
      const updateServiceDto: UpdateServiceDto = {
        title: 'Updated Title',
        isActive: false,
      };
      const adminId = 'admin-id';

      const mockUpdateResponse = {
        success: true,
        message: 'Service updated successfully',
        data: { ...mockService, ...updateServiceDto },
      };

      mockServicesService.update.mockResolvedValue(mockUpdateResponse);

      const result = await controller.update(serviceId, updateServiceDto, adminId);

      expect(result).toEqual(mockUpdateResponse);
      expect(mockServicesService.update).toHaveBeenCalledWith(
        serviceId,
        updateServiceDto,
        adminId,
      );
      expect(mockServicesService.update).toHaveBeenCalledTimes(1);
    });
  });

  describe('remove', () => {
    it('should delete a service', async () => {
      const serviceId = '123e4567-e89b-12d3-a456-426614174000';
      const adminId = 'admin-id';

      const mockDeleteResponse = {
        success: true,
        message: 'Service deleted successfully',
      };

      mockServicesService.remove.mockResolvedValue(mockDeleteResponse);

      const result = await controller.remove(serviceId, adminId);

      expect(result).toEqual(mockDeleteResponse);
      expect(mockServicesService.remove).toHaveBeenCalledWith(serviceId, adminId);
      expect(mockServicesService.remove).toHaveBeenCalledTimes(1);
    });
  });
});
