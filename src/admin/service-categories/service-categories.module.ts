import { Module } from '@nestjs/common';
import { ServiceCategoriesService } from './service-categories.service';
import { ServiceCategoriesController } from './service-categories.controller';
import { ServiceCategoriesRepository } from './service-categories.repository';
import { PrismaService } from '../../prisma.service';

@Module({
  controllers: [ServiceCategoriesController],
  providers: [ServiceCategoriesService,ServiceCategoriesRepository,PrismaService],
})
export class ServiceCategoriesModule {}
