// src/api/packages/packages.controller.ts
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
import { PackagesService } from './packages.service';
import { CreatePackageDto } from './dto/create-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { QueryPackageDto } from './dto/query-package.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Packages')
@Controller('/packages')
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) { }

  @Post('/create')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('package.create')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '[Admin] Create new package' })
  create(
    @Body() createPackageDto: CreatePackageDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.packagesService.create(createPackageDto, adminId);
  }

  @Get('/list')
  @Public()
  @ApiOperation({ summary: 'Get all packages (public)' })
  findAll(@Query() query: QueryPackageDto) {
    return this.packagesService.findAll(query);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get package by ID (public)' })
  findOne(@Param('id') id: string) {
    return this.packagesService.findOne(id);
  }

  @Patch('update/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('package.update')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Update package' })
  update(
    @Param('id') id: string,
    @Body() updatePackageDto: UpdatePackageDto,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.packagesService.update(id, updatePackageDto, adminId);
  }

  @Delete('delete/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('package.delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Delete package' })
  remove(
    @Param('id') id: string,
    @CurrentUser('userId') adminId: string,
  ) {
    return this.packagesService.remove(id, adminId);
  }
}
