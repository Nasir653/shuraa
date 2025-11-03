// src/api/services/services.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ServicesService } from './services.service';
import { ServicesRepository } from './services.repository';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

describe('ServicesService', () => {
  let service: ServicesService;
  let repository: ServicesRepository;

  const mockService = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    icon: 'ph:buildings',
    title: 'UAE Company Formation',
    subtitle: 'Business setup',
    description: 'Set up mainland & free zone companies with full compliance.',
    href: '#uae-company-formation',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    createdById: null,
    updatedById: null,
  };

  const mockServicesRepository = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByTitle: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
    count: jest.fn(),
    getActiveServices: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServicesService,
        {
          provide: ServicesRepository,
          useValue: mockServicesRepository,
        },
      ],
    }).compile();

    service = module.get<ServicesService>(ServicesService);
    repository = module.get<ServicesRepository>(ServicesRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createServiceDto: CreateServiceDto = {
      icon: 'ph:buildings',
      title: 'UAE Company Formation',
      subtitle: 'Business setup',
      description: 'Set up mainland & free zone companies with full compliance.',
      href: '#uae-company-formation',
      isActive: true,
    };

    it('should create a service successfully', async () => {
      mockServicesRepository.findByTitle.mockResolvedValue(null);
      mockServicesRepository.create.mockResolvedValue(mockService);

      const result = await service.create(createServiceDto, 'admin-id');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Service created successfully');
      expect(result.data.title).toBe(mockService.title);
      expect(mockServicesRepository.findByTitle).toHaveBeenCalledWith(createServiceDto.title);
      expect(mockServicesRepository.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if service title already exists', async () => {
      mockServicesRepository.findByTitle.mockResolvedValue(mockService);

      await expect(service.create(createServiceDto, 'admin-id')).rejects.toThrow(
        ConflictException,
      );
      expect(mockServicesRepository.findByTitle).toHaveBeenCalledWith(createServiceDto.title);
      expect(mockServicesRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated services', async () => {
      const query = { page: 1, limit: 10, isActive: true };
      
      mockServicesRepository.findAll.mockResolvedValue([mockService]);
      mockServicesRepository.count.mockResolvedValue(1);

      const result = await service.findAll(query);

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(mockServicesRepository.findAll).toHaveBeenCalled();
      expect(mockServicesRepository.count).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a service by id', async () => {
      mockServicesRepository.findOne.mockResolvedValue(mockService);

      const result = await service.findOne(mockService.id);

      expect(result.success).toBe(true);
      expect(result.data.id).toBe(mockService.id);
      expect(mockServicesRepository.findOne).toHaveBeenCalledWith(mockService.id);
    });

    it('should throw NotFoundException if service not found', async () => {
      mockServicesRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const updateServiceDto: UpdateServiceDto = {
      title: 'Updated Title',
    };

    it('should update a service successfully', async () => {
      mockServicesRepository.findOne.mockResolvedValue(mockService);
      mockServicesRepository.findByTitle.mockResolvedValue(null);
      mockServicesRepository.update.mockResolvedValue({
        ...mockService,
        ...updateServiceDto,
      });

      const result = await service.update(mockService.id, updateServiceDto, 'admin-id');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Service updated successfully');
      expect(mockServicesRepository.update).toHaveBeenCalled();
    });

    it('should throw ConflictException if new title already exists', async () => {
      const anotherService = { ...mockService, id: 'different-id' };
      
      mockServicesRepository.findOne.mockResolvedValue(mockService);
      mockServicesRepository.findByTitle.mockResolvedValue(anotherService);

      await expect(
        service.update(mockService.id, updateServiceDto, 'admin-id'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should soft delete a service', async () => {
      mockServicesRepository.findOne.mockResolvedValue(mockService);
      mockServicesRepository.softDelete.mockResolvedValue(mockService);

      const result = await service.remove(mockService.id, 'admin-id');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Service deleted successfully');
      expect(mockServicesRepository.softDelete).toHaveBeenCalledWith(
        mockService.id,
        'admin-id',
      );
    });
  });

  describe('getActiveServices', () => {
    it('should return all active services', async () => {
      mockServicesRepository.getActiveServices.mockResolvedValue([mockService]);

      const result = await service.getActiveServices();

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(mockServicesRepository.getActiveServices).toHaveBeenCalled();
    });
  });
});
