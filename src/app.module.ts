import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';


import { AuthModule } from './api/auth/auth.module';
import { CommonModule } from './common/common.module';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './prisma.service';
import { PermissionsModule } from './admin/permissions/permissions.module';
import { UsersModule } from './admin/users/users.module';
import { PackagesModule } from './api/packages/packages.module';
import { ServicesModule } from './api/services/services.module';
import { OffersModule } from './api/offers/offers.module';
import { ClientsModule } from './api/clients/clients.module';
import { ServiceCategoriesModule } from './admin/service-categories/service-categories.module';



@Module({
  imports: [ ConfigModule.forRoot({
      isGlobal: true,}), 
      AuthModule, CommonModule, PermissionsModule, UsersModule, PackagesModule, ServicesModule, OffersModule, ClientsModule, ServiceCategoriesModule],
  controllers: [AppController],
  providers: [AppService,PrismaService],
   exports: [PrismaService], 
})
export class AppModule {}

