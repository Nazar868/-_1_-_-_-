import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateShowingDto } from './dto/create-showing.dto';
import { CreateBookingDto } from './dto/create-booking.dto';
import { ShowingsService } from './showings.service';

@ApiTags('showings')
@Controller()
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post('showings')
  @ApiOperation({ summary: 'Створити сеанс' })
  @ApiResponse({ status: 201, description: 'Сеанс створено' })
  @ApiResponse({ status: 400, description: 'Некоректні дані або залежність не знайдена' })
  create(@Body() dto: CreateShowingDto) { return this.showingsService.create(dto); }

  @Get('showings')
  @ApiOperation({ summary: 'Отримати розклад сеансів' })
  @ApiQuery({ name: 'filmId', required: false })
  @ApiQuery({ name: 'date', required: false, example: '2030-06-15' })
  @ApiResponse({ status: 200, description: 'Відсортований розклад із назвами фільму та залу' })
  @ApiResponse({ status: 400, description: 'Неправильний формат date' })
  findAll(@Query('filmId') filmId?: string, @Query('date') date?: string) {
    return this.showingsService.findAll(filmId, date);
  }

  @Get('showings/:id')
  @ApiOperation({ summary: 'Отримати сеанс' })
  @ApiResponse({ status: 200, description: 'Сеанс із назвами фільму та залу' })
  @ApiResponse({ status: 404, description: 'Сеанс не знайдено' })
  findOne(@Param('id') id: string) { return this.showingsService.findOne(id); }

  @Get('showings/:id/seats')
  @ApiOperation({ summary: 'Отримати місця та їх зайнятість' })
  @ApiResponse({ status: 200, description: 'Список місць із isBooked' })
  @ApiResponse({ status: 404, description: 'Сеанс не знайдено' })
  getSeats(@Param('id') id: string) { return this.showingsService.getSeats(id); }

  @Get('bookings')
  @ApiTags('bookings')
  @ApiOperation({ summary: 'Отримати всі бронювання' })
  @ApiResponse({ status: 200, description: 'Масив бронювань' })
  findAllBookings() { return this.showingsService.findAllBookings(); }

  @Post('showings/:id/bookings')
  @ApiTags('bookings')
  @ApiOperation({ summary: 'Створити бронювання місць' })
  @ApiResponse({ status: 201, description: 'Бронювання створено' })
  @ApiResponse({ status: 400, description: 'Некоректний список місць' })
  @ApiResponse({ status: 404, description: 'Сеанс не знайдено' })
  @ApiResponse({ status: 409, description: 'Місце вже заброньоване' })
  createBooking(@Param('id') id: string, @Body() dto: CreateBookingDto) {
    return this.showingsService.createBooking(id, dto);
  }

  @Get('showings/:id/bookings')
  @ApiTags('bookings')
  @ApiOperation({ summary: 'Отримати бронювання сеансу' })
  @ApiResponse({ status: 200, description: 'Бронювання сеансу' })
  @ApiResponse({ status: 404, description: 'Сеанс не знайдено' })
  findBookingsByShowing(@Param('id') id: string) {
    return this.showingsService.findBookingsByShowing(id);
  }

  @Delete('bookings/:id')
  @ApiTags('bookings')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Скасувати бронювання' })
  @ApiResponse({ status: 204, description: 'Бронювання скасовано' })
  @ApiResponse({ status: 404, description: 'Бронювання не знайдено' })
  cancelBooking(@Param('id') id: string) { return this.showingsService.cancelBooking(id); }
}
