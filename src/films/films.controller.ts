import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmsService } from './films.service';
import { ShowingsService } from '../showings/showings.service';
import { Inject, forwardRef } from '@nestjs/common';

@ApiTags('films')
@Controller('films')
export class FilmsController {
  constructor(
    private readonly filmsService: FilmsService,
    @Inject(forwardRef(() => ShowingsService)) private readonly showingsService: ShowingsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Створити фільм' })
  @ApiResponse({ status: 201, description: 'Фільм створено' })
  @ApiResponse({ status: 400, description: 'Некоректні дані' })
  create(@Body() dto: CreateFilmDto) { return this.filmsService.create(dto); }

  @Get()
  @ApiOperation({ summary: 'Отримати всі фільми' })
  @ApiResponse({ status: 200, description: 'Масив фільмів' })
  findAll() { return this.filmsService.findAll(); }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати фільм за ID' })
  @ApiResponse({ status: 200, description: 'Фільм знайдено' })
  @ApiResponse({ status: 404, description: 'Фільм не знайдено' })
  findOne(@Param('id') id: string) { return this.filmsService.findOne(id); }

  @Patch(':id')
  @ApiOperation({ summary: 'Оновити фільм' })
  @ApiResponse({ status: 200, description: 'Фільм оновлено' })
  @ApiResponse({ status: 400, description: 'Некоректні дані' })
  @ApiResponse({ status: 404, description: 'Фільм не знайдено' })
  update(@Param('id') id: string, @Body() dto: UpdateFilmDto) { return this.filmsService.update(id, dto); }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити фільм' })
  @ApiResponse({ status: 204, description: 'Фільм видалено' })
  @ApiResponse({ status: 404, description: 'Фільм не знайдено' })
  @ApiResponse({ status: 409, description: 'Фільм використовується сеансом' })
  remove(@Param('id') id: string) { return this.showingsService.removeFilm(id); }
}
