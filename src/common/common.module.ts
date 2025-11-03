// src/common/common.module.ts
import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { TokenService } from './services/token.service';
import { EmailService } from './services/email.service';
import { PrismaService } from '../prisma.service';


@Global() 
@Module({
  imports: [
    ConfigModule,
    JwtModule.register({}),
  ],
  providers: [
    JwtStrategy,
    JwtRefreshStrategy,
    TokenService,
    EmailService,
    PrismaService
  ],
  exports: [
    JwtStrategy,
    JwtRefreshStrategy,
    TokenService,
    EmailService,
  
  ],
})
export class CommonModule {}
