// src/api/services/services.controller.ts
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
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { QueryServiceDto } from './dto/query-service.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Services')
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post('create')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('service.create')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '[Admin] Create new service' })
  create(
    @Body() createServiceDto: CreateServiceDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.servicesService.create(createServiceDto, adminId);
  }

  @Get('list')
  @Public()
  @ApiOperation({ summary: 'Get all services (public)' })
  @ApiResponse({ status: 200, description: 'Services retrieved successfully' })
  findAll(@Query() query: QueryServiceDto) {
    return this.servicesService.findAll(query);
  }

  // ✅ New endpoint: Get services by category
  @Get('category/:categoryId')
  @Public()
  @ApiOperation({ summary: 'Get services by category (public)' })
  @ApiResponse({ status: 200, description: 'Services retrieved successfully' })
  getByCategory(@Param('categoryId') categoryId: string) {
    return this.servicesService.getServicesByCategory(categoryId);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get service by ID (public)' })
  findOne(@Param('id') id: string) {
    return this.servicesService.findOne(id);
  }

  @Patch('update/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('service.update')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Update service' })
  update(
    @Param('id') id: string,
    @Body() updateServiceDto: UpdateServiceDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.servicesService.update(id, updateServiceDto, adminId);
  }

  @Delete('delete/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('service.delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Delete service' })
  remove(
    @Param('id') id: string,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.servicesService.remove(id, adminId);
  }
}
