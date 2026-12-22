import {
  BadRequestException, ConflictException, Injectable, NotFoundException, Inject, forwardRef,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { Seat } from '../halls/hall.entity';
import { Booking } from './booking.entity';
import { Showing } from './showing.entity';
import { CreateShowingDto } from './dto/create-showing.dto';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class ShowingsService {
  private readonly showings: Showing[] = [];
  private readonly bookings: Booking[] = [];

  constructor(
    @Inject(forwardRef(() => FilmsService)) private readonly filmsService: FilmsService,
    @Inject(forwardRef(() => HallsService)) private readonly hallsService: HallsService,
  ) {}

  create(dto: CreateShowingDto): Showing {
    this.filmsService.findOne(dto.filmId);
    this.hallsService.findOne(dto.hallId);

    const startsAt = new Date(dto.startsAt);
    if (Number.isNaN(startsAt.getTime())) {
      throw new BadRequestException('startsAt must be a valid ISO 8601 date');
    }
    if (startsAt.getTime() < Date.now()) {
      throw new BadRequestException('startsAt must not be in the past');
    }

    const showing: Showing = { id: randomUUID(), ...dto, startsAt: startsAt.toISOString() };
    this.showings.push(showing);
    return showing;
  }

  findAll(filmId?: string, date?: string) {
    if (date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new BadRequestException('date must have YYYY-MM-DD format');
    }
    if (date !== undefined) {
      const parsed = new Date(`${date}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
        throw new BadRequestException('date must be a valid calendar date in YYYY-MM-DD format');
      }
    }

    return this.showings
      .filter((showing) => !filmId || showing.filmId === filmId)
      .filter((showing) => !date || showing.startsAt.slice(0, 10) === date)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt) || a.id.localeCompare(b.id))
      .map((showing) => this.presentShowing(showing));
  }

  findOne(id: string) {
    return this.presentShowing(this.getShowing(id));
  }

  private getShowing(id: string): Showing {
    const showing = this.showings.find((item) => item.id === id);
    if (!showing) throw new NotFoundException(`Showing with id "${id}" not found`);
    return showing;
  }

  private presentShowing(showing: Showing) {
    const film = this.filmsService.findOne(showing.filmId);
    const hall = this.hallsService.findOne(showing.hallId);
    return {
      id: showing.id,
      filmId: showing.filmId,
      filmTitle: film.title,
      hallId: showing.hallId,
      hallName: hall.name,
      startsAt: showing.startsAt,
      price: showing.price,
    };
  }

  getSeats(showingId: string) {
    const showing = this.getShowing(showingId);
    const allSeats = this.hallsService.getSeats(showing.hallId);
    const booked = new Set(
      this.bookings
        .filter((booking) => booking.showingId === showingId)
        .flatMap((booking) => booking.seats.map((seat) => `${seat.row}-${seat.seat}`)),
    );
    return allSeats.map((seat) => ({
      ...seat,
      isBooked: booked.has(`${seat.row}-${seat.seat}`),
    }));
  }

  findAllBookings(): Booking[] { return [...this.bookings]; }

  findBookingsByShowing(showingId: string): Booking[] {
    this.getShowing(showingId);
    return this.bookings.filter((booking) => booking.showingId === showingId);
  }

  createBooking(showingId: string, dto: CreateBookingDto): Booking {
    const showing = this.getShowing(showingId);
    const hall = this.hallsService.findOne(showing.hallId);

    // Validate every seat before changing state: no partial booking is possible.
    const requested = new Set<string>();
    for (const seat of dto.seats) {
      if (!Number.isInteger(seat.row) || seat.row < 1 ||
          !Number.isInteger(seat.seat) || seat.seat < 1) {
        throw new BadRequestException('Each seat row and seat must be positive integers');
      }
      if (seat.row > hall.rows || seat.seat > hall.seatsPerRow) {
        throw new BadRequestException(`Seat row ${seat.row}, seat ${seat.seat} does not exist in hall "${hall.name}"`);
      }
      const key = `${seat.row}-${seat.seat}`;
      if (requested.has(key)) throw new BadRequestException(`Duplicate seat ${key}`);
      requested.add(key);
    }

    const alreadyBooked = new Set(
      this.bookings
        .filter((booking) => booking.showingId === showingId)
        .flatMap((booking) => booking.seats.map((seat) => `${seat.row}-${seat.seat}`)),
    );
    const conflict = [...requested].find((key) => alreadyBooked.has(key));
    if (conflict) throw new ConflictException(`Seat ${conflict} is already booked`);

    const seats: Seat[] = dto.seats.map(({ row, seat }) => ({ row, seat }));
    const booking: Booking = {
      id: randomUUID(),
      showingId,
      seats,
      totalPrice: showing.price * seats.length,
    };
    this.bookings.push(booking);
    return booking;
  }

  cancelBooking(id: string): void {
    const index = this.bookings.findIndex((booking) => booking.id === id);
    if (index < 0) throw new NotFoundException(`Booking with id "${id}" not found`);
    this.bookings.splice(index, 1);
  }

  hasShowingsForFilm(filmId: string): boolean {
    return this.showings.some((showing) => showing.filmId === filmId);
  }

  hasShowingsForHall(hallId: string): boolean {
    return this.showings.some((showing) => showing.hallId === hallId);
  }

  removeFilm(id: string): void {
    this.filmsService.removeIfUnused(id, this.hasShowingsForFilm(id));
  }

  removeHall(id: string): void {
    this.hallsService.removeIfUnused(id, this.hasShowingsForHall(id));
  }
}
