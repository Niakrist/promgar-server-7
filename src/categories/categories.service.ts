import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { FilterBearingDto } from '../bearings/dto/filter-bearing.dto';
import { FilterHelperService } from 'src/common/filter-helper.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService,
    private filterHelper: FilterHelperService,
  ) { }

  async create(createCategoryDto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: createCategoryDto,
    });
  }

  async findAll() {
    return this.prisma.category.findMany({
      include: {
        parent: true,
        children: true,
      },
    });
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
      },
    });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        parent: true,
        children: true,
      },
    });
    if (!category) {
      throw new NotFoundException(`Category with slug "${slug}" not found`);
    }
    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id);
    return this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.category.delete({
      where: { id },
    });
  }

  // Получение товаров по категории (с учётом дочерних)
  async getBearingsByCategorySlug(slug: string, filterDto: FilterBearingDto) {
    const category = await this.findBySlug(slug);
    const categoryIds = await this.getCategoryTreeIds(category.id);

    const { where, orderBy, skip, take } = this.filterHelper.buildFilterQuery(filterDto);

    // Добавляем фильтр по категориям
    where.categories = { some: { id: { in: categoryIds } } };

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
        },
      }),
      this.prisma.bearing.count({ where }),
    ]);

    return {
      category,
      items,
      total,
      page: filterDto.page || 1,
      limit: filterDto.limit || 10,
      totalPages: Math.ceil(total / (filterDto.limit || 10)),
    };
  }

  // Вспомогательный метод для получения всех ID дочерних категорий (рекурсивно)
  private async getCategoryTreeIds(categoryId: number): Promise<number[]> {
    const result = [categoryId];
    const children = await this.prisma.category.findMany({
      where: { parentId: categoryId },
      select: { id: true },
    });
    for (const child of children) {
      result.push(...(await this.getCategoryTreeIds(child.id)));
    }
    return result;
  }

}
