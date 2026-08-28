import { Injectable, BadRequestException } from '@nestjs/common';
import { FilterBearingDto } from '../bearings/dto/filter-bearing.dto';

@Injectable()
export class FilterHelperService {
  /**
   * Строит объекты where, orderBy, skip, take на основе DTO фильтрации
   */
  buildFilterQuery(filterDto: FilterBearingDto) {
    const {
      search,
      minPrice,
      maxPrice,
      minInnerDiameter,
      maxInnerDiameter,
      minOuterDiameter,
      maxOuterDiameter,
      minWidth,
      maxWidth,
      brandIds,
      bearingTypeIds,
      rollingElementIds,
      rowTypeIds,
      loadTypeIds,
      specsFilter,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 10,
    } = filterDto;

    const where: any = {};

    // Поиск по имени или артикулу
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { article: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Цена
    if (minPrice !== undefined) where.price = { ...where.price, gte: minPrice };
    if (maxPrice !== undefined) where.price = { ...where.price, lte: maxPrice };

    // Диаметры и ширина
    if (minInnerDiameter !== undefined) where.innerDiameter = { ...where.innerDiameter, gte: minInnerDiameter };
    if (maxInnerDiameter !== undefined) where.innerDiameter = { ...where.innerDiameter, lte: maxInnerDiameter };
    if (minOuterDiameter !== undefined) where.outerDiameter = { ...where.outerDiameter, gte: minOuterDiameter };
    if (maxOuterDiameter !== undefined) where.outerDiameter = { ...where.outerDiameter, lte: maxOuterDiameter };
    if (minWidth !== undefined) where.width = { ...where.width, gte: minWidth };
    if (maxWidth !== undefined) where.width = { ...where.width, lte: maxWidth };

    // Внешние ключи (массивы)
    if (brandIds?.length) where.brandId = { in: brandIds };
    if (bearingTypeIds?.length) where.bearingTypeId = { in: bearingTypeIds };
    if (rollingElementIds?.length) where.rollingElementId = { in: rollingElementIds };
    if (rowTypeIds?.length) where.rowTypeId = { in: rowTypeIds };
    if (loadTypeIds?.length) where.loadTypeId = { in: loadTypeIds };

    // Фильтр по specs (JSONB)
    if (specsFilter) {
      try {
        const specsObj = JSON.parse(specsFilter);
        // Для каждого ключа добавляем условие равенства
        for (const [key, value] of Object.entries(specsObj)) {
          where.specs = {
            path: [key],
            equals: value,
          };
        }
      } catch (e) {
        throw new BadRequestException('Invalid specsFilter JSON format');
      }
    }

    // Сортировка
    const orderBy = { [sortBy]: sortOrder };

    // Пагинация
    const skip = (page - 1) * limit;
    const take = limit;

    return { where, orderBy, skip, take };
  }
}
