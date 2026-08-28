import { Module } from '@nestjs/common';
import { BearingsService } from './bearings.service';
import { BearingsController } from './bearings.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [PrismaModule, CommonModule],
  controllers: [BearingsController],
  providers: [BearingsService],
})
export class BearingsModule {}