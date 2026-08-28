import { PartialType } from '@nestjs/mapped-types';
import { CreateBearingDto } from './create-bearing.dto';

export class UpdateBearingDto extends PartialType(CreateBearingDto) {}