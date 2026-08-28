import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  IsArray,
  IsObject,
  Min,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBearingDto {
  @IsString()
  name!: string;

  @IsString()
  slug!: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  article!: string;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  price!: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  quantity!: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  weight?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  innerDiameter?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  outerDiameter?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  width?: number;

  @IsNumber()
  brandId!: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  bearingTypeId?: number;

  @IsNumber()
  rollingElementId!: number;

  @IsNumber()
  rowTypeId!: number;

  @IsNumber()
  loadTypeId!: number;

  @IsObject()
  @IsOptional()
  specs?: Record<string, any>;

  @IsArray()
  @IsOptional()
  @IsUrl({}, { each: true })
  images?: string[];

  @IsArray()
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  categoryIds?: number[];
}
