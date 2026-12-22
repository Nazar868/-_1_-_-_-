import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Hall, Seat } from './hall.entity';
import { CreateHallDto } from './dto/create-hall.dto';

@Injectable()
export class HallsService {
  private readonly halls: Hall[] = [];

  create(dto: CreateHallDto): Hall {
    if (this.halls.some((hall) => hall.name.toLowerCase() === dto.name.toLowerCase())) {
      throw new ConflictException(`Hall named "${dto.name}" already exists`);
    }
    const hall: Hall = { id: randomUUID(), ...dto };
    this.halls.push(hall);
    return hall;
  }

  findAll(): Hall[] { return [...this.halls]; }

  findOne(id: string): Hall {
    const hall = this.halls.find((item) => item.id === id);
    if (!hall) throw new NotFoundException(`Hall with id "${id}" not found`);
    return hall;
  }

  getSeats(id: string): Seat[] {
    const hall = this.findOne(id);
    const seats: Seat[] = [];
    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) seats.push({ row, seat });
    }
    return seats;
  }

  removeIfUnused(id: string, hasShowings: boolean): void {
    this.findOne(id);
    if (hasShowings) throw new ConflictException(`Hall "${id}" is used by one or more showings`);
    this.halls.splice(this.halls.findIndex((hall) => hall.id === id), 1);
  }
}
