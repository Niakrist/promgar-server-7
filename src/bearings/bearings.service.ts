import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBearingDto } from './dto/create-bearing.dto';
import { UpdateBearingDto } from './dto/update-bearing.dto';
import { FilterHelperService } from '../common/filter-helper.service';
import { FilterBearingDto } from './dto/filter-bearing.dto';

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
}