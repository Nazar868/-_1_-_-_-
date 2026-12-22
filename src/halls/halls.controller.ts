import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Body } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateHallDto } from './dto/create-hall.dto';
import { HallsService } from './halls.service';
import { ShowingsService } from '../showings/showings.service';
import { Inject, forwardRef } from '@nestjs/common';

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(
    private readonly hallsService: HallsService,
    @Inject(forwardRef(() => ShowingsService)) private readonly showingsService: ShowingsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Створити зал' })
  @ApiResponse({ status: 201, description: 'Зал створено' })
  @ApiResponse({ status: 400, description: 'Некоректні дані' })
  @ApiResponse({ status: 409, description: 'Назва залу вже зайнята' })
  create(@Body() dto: CreateHallDto) { return this.hallsService.create(dto); }

  @Get()
  @ApiOperation({ summary: 'Отримати всі зали' })
  @ApiResponse({ status: 200, description: 'Масив залів' })
  findAll() { return this.hallsService.findAll(); }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати зал зі схемою місць' })
  @ApiResponse({ status: 200, description: 'Зал та всі його місця' })
  @ApiResponse({ status: 404, description: 'Зал не знайдено' })
  findOne(@Param('id') id: string) {
    const hall = this.hallsService.findOne(id);
    return { ...hall, seats: this.hallsService.getSeats(id) };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити зал' })
  @ApiResponse({ status: 204, description: 'Зал видалено' })
  @ApiResponse({ status: 404, description: 'Зал не знайдено' })
  @ApiResponse({ status: 409, description: 'Зал використовується сеансом' })
  remove(@Param('id') id: string) { return this.showingsService.removeHall(id); }
}
