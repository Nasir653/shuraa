// src/admin/service-categories/service-categories.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ServiceCategoriesService } from './service-categories.service';
import { CreateServiceCategoryDto } from './dto/create-service-category.dto';
import { UpdateServiceCategoryDto } from './dto/update-service-category.dto';
import { QueryServiceCategoryDto } from './dto/query-service-category.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Admin - Service Categories')
@Controller('admin/service-categories')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class ServiceCategoriesController {
  constructor(
    private readonly serviceCategoriesService: ServiceCategoriesService,
  ) {}

  @Post()
  @RequirePermissions('service.category.create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create service category' })
  @ApiResponse({ status: 201, description: 'Category created successfully' })
  @ApiResponse({ status: 409, description: 'Category already exists' })
  create(
    @Body() createCategoryDto: CreateServiceCategoryDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.serviceCategoriesService.create(createCategoryDto, adminId);
  }

  @Get()
  @RequirePermissions('service.category.view')
  @ApiOperation({ summary: 'Get all service categories' })
  @ApiResponse({ status: 200, description: 'Categories retrieved successfully' })
  findAll(@Query() query: QueryServiceCategoryDto) {
    return this.serviceCategoriesService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('service.category.view')
  @ApiOperation({ summary: 'Get category by ID' })
  @ApiResponse({ status: 200, description: 'Category retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  findOne(@Param('id') id: string) {
    return this.serviceCategoriesService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('service.category.update')
  @ApiOperation({ summary: 'Update category' })
  @ApiResponse({ status: 200, description: 'Category updated successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  @ApiResponse({ status: 409, description: 'Category name/slug already exists' })
  update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateServiceCategoryDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.serviceCategoriesService.update(id, updateCategoryDto, adminId);
  }

  @Delete(':id')
  @RequirePermissions('service.category.delete')
  @ApiOperation({ summary: 'Delete category' })
  @ApiResponse({ status: 200, description: 'Category deleted successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  remove(
    @Param('id') id: string,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.serviceCategoriesService.remove(id, adminId);
  }
}
