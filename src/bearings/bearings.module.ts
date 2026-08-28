import { Module } from '@nestjs/common';
import { BearingsService } from './bearings.service';
import { BearingsController } from './bearings.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonModule } from '../common/common.module';
import { ImportController } from './import.controller';

@Module({
  imports: [PrismaModule, CommonModule],
  controllers: [BearingsController, ImportController],
  providers: [BearingsService],
})
export class BearingsModule {}