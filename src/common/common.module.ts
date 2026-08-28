import { Module } from '@nestjs/common';
import { FilterHelperService } from './filter-helper.service';

@Module({
  providers: [FilterHelperService],
  exports: [FilterHelperService],
})
export class CommonModule {}