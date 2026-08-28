import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBearingDto } from './dto/create-bearing.dto';
import { UpdateBearingDto } from './dto/update-bearing.dto';
import { FilterHelperService } from '../common/filter-helper.service';
import { FilterBearingDto } from './dto/filter-bearing.dto';
import * as XLSX from 'xlsx';

@Injectable()
export class BearingsService {
  constructor(
    private prisma: PrismaService,
    private filterHelper: FilterHelperService,
  ) { }

  async create(createBearingDto: CreateBearingDto) {
    const { categoryIds, ...data } = createBearingDto;
    return this.prisma.bearing.create({
      data: {
        ...data,
        categories: categoryIds?.length
          ? { connect: categoryIds.map(id => ({ id })) }
          : undefined,
      },
      include: {
        brand: true,
        bearingType: true,
        rollingElement: true,
        rowType: true,
        loadType: true,
        categories: true, // добавьте это
      },
    });
  }

  async findAllWithFilters(filterDto: FilterBearingDto) {
    const { where, orderBy, skip, take } = this.filterHelper.buildFilterQuery(filterDto);

    const [items, total] = await Promise.all([
      this.prisma.bearing.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          brand: true,
          bearingType: true,
          rollingElement: true,
          rowType: true,
          loadType: true,
          categories: true, // добавим включение категорий
        },
      }),
      this.prisma.bearing.count({ where }),
    ]);

    return {
      items,
      total,
      page: filterDto.page || 1,
      limit: filterDto.limit || 10,
      totalPages: Math.ceil(total / (filterDto.limit || 10)),
    };
  }

  async findOne(id: string) {
    const bearing = await this.prisma.bearing.findUnique({
      where: { id },
      include: {
        brand: true,
        bearingType: true,
        rollingElement: true,
        rowType: true,
        loadType: true,
        categories: true,
      },
    });
    if (!bearing) {
      throw new NotFoundException(`Bearing with ID ${id} not found`);
    }
    return bearing;
  }

  async findBySlug(slug: string) {
    const bearing = await this.prisma.bearing.findUnique({
      where: { slug },
      include: {
        brand: true,
        bearingType: true,
        rollingElement: true,
        rowType: true,
        loadType: true,
        categories: true,

      },
    });
    if (!bearing) {
      throw new NotFoundException(`Bearing with slug "${slug}" not found`);
    }
    return bearing;
  }

  async update(id: string, updateBearingDto: UpdateBearingDto) {
    await this.findOne(id);
    const { categoryIds, ...data } = updateBearingDto;
    return this.prisma.bearing.update({
      where: { id },
      data: {
        ...data,
        categories: categoryIds !== undefined
          ? { set: categoryIds.map(id => ({ id })) }
          : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.bearing.delete({
      where: { id },
    });
  }


  async importFromExcel(fileBuffer: Buffer): Promise<{ success: number; errors: any[] }> {
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const rows: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    const errors: any[] = [];
    let successCount = 0;

    for (const row of rows) {
      try {
        const dto = await this.mapRowToCreateDto(row);
        await this.create(dto);
        successCount++;
      } catch (error) {
        if (error instanceof Error) {

          errors.push({ row, error: error.message });
        } else {
          errors.push({ row, error: new Error(String(error)) });
        }
      }
    }

    return { success: successCount, errors };
  }

  private async mapRowToCreateDto(row: any): Promise<CreateBearingDto> {
    // 1. Бренд (обязательный)
    const brand = await this.prisma.brand.findUnique({ where: { name: row.brandName } });
    if (!brand) throw new Error(`Brand "${row.brandName}" not found`);

    // 2. Тип подшипника (опциональный)
    let bearingTypeId: number | undefined;
    if (row.bearingTypeName) {
      const bearingType = await this.prisma.bearingType.findUnique({ where: { name: row.bearingTypeName } });
      if (!bearingType) throw new Error(`BearingType "${row.bearingTypeName}" not found`);
      bearingTypeId = bearingType.id;
    }

    // 3. Тело качения (обязательный)
    const rollingElement = await this.prisma.rollingElement.findUnique({ where: { name: row.rollingElementName } });
    if (!rollingElement) throw new Error(`RollingElement "${row.rollingElementName}" not found`);

    // 4. Рядность (обязательный)
    const rowType = await this.prisma.rowType.findUnique({ where: { name: row.rowTypeName } });
    if (!rowType) throw new Error(`RowType "${row.rowTypeName}" not found`);

    // 5. Тип нагрузки (обязательный)
    const loadType = await this.prisma.loadType.findUnique({ where: { name: row.loadTypeName } });
    if (!loadType) throw new Error(`LoadType "${row.loadTypeName}" not found`);

    // 6. Обработка категорий (по названиям через запятую)
    let categoryIds: number[] = [];
    if (row.categoryNames) {
      const names = row.categoryNames.split(',').map((s: string) => s.trim());
      const categories = await this.prisma.category.findMany({
        where: { name: { in: names } },
      });
      if (categories.length !== names.length) {
        const foundNames = categories.map(c => c.name);
        const missing = names.filter(name => !foundNames.includes(name));
        throw new Error(`Categories not found: ${missing.join(', ')}`);
      }
      categoryIds = categories.map(c => c.id);
    }

    // 7. Парсинг specs (JSON-строка)
    let specs = {};
    if (row.specs) {
      try {
        specs = JSON.parse(row.specs);
      } catch {
        throw new Error('Invalid specs JSON');
      }
    }

    // 8. Парсинг images (список URL через запятую)
    let images: string[] = [];
    if (row.images) {
      images = row.images.split(',').map((s: string) => s.trim());
    }



    // 9. Сборка и возврат DTO
    return {
      name: row.name,
      slug: row.slug,
      title: row.title || undefined,
      description: row.description || undefined,
      content: row.seoText || undefined, // используем seoText как content
      article: String(row.article),       // явное преобразование в строку
      price: parseFloat(row.price),
      quantity: parseInt(row.quantity, 10),
      brandId: brand.id,
      bearingTypeId,
      rollingElementId: rollingElement.id,
      rowTypeId: rowType.id,
      loadTypeId: loadType.id,
      innerDiameter: row.innerDiameter ? parseFloat(row.innerDiameter) : undefined,
      outerDiameter: row.outerDiameter ? parseFloat(row.outerDiameter) : undefined,
      width: row.width ? parseFloat(row.width) : undefined,
      weight: row.weight ? parseFloat(row.weight) : undefined,
      specs,
      images,
      categoryIds,
    };
  }



}