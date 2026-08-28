import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { BearingsService } from './bearings.service';
import { CreateBearingDto } from './dto/create-bearing.dto';
import { UpdateBearingDto } from './dto/update-bearing.dto';
import { AuthGuard } from '@nestjs/passport';
import { FilterBearingDto } from './dto/filter-bearing.dto';

@Controller('bearings')
export class BearingsController {
  constructor(private readonly bearingsService: BearingsService) { }

  @Post()
  @UseGuards(AuthGuard('jwt')) // только авторизованные
  create(@Body() createBearingDto: CreateBearingDto) {
    return this.bearingsService.create(createBearingDto);
  }

  @Get()
  findAll(@Query() filterDto: FilterBearingDto) {
    return this.bearingsService.findAllWithFilters(filterDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bearingsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  update(@Param('id') id: string, @Body() updateBearingDto: UpdateBearingDto) {
    return this.bearingsService.update(id, updateBearingDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id') id: string) {
    return this.bearingsService.remove(id);
  }


}
