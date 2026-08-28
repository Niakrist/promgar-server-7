import { IsString, IsOptional, IsNumber, IsPositive, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class ImportBearingDto {
  @IsString()
  name!: string;

  @IsString()
  slug!: string;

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

  @IsString()
  brandName!: string; // или brandSlug – будем искать по name

  @IsString()
  bearingTypeName!: string;

  @IsString()
  rollingElementName!: string;

  @IsString()
  rowTypeName!: string;

  @IsString()
  loadTypeName!: string;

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
  @IsOptional()
  @Type(() => Number)
  weight?: number;

  @IsString()
  @IsOptional()
  specs?: string; // JSON строка

  @IsString()
  @IsOptional()
  images?: string; // список URL через запятую
}
