import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Film } from './film.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';

@Injectable()
export class FilmsService {
  private readonly films: Film[] = [];

  create(dto: CreateFilmDto): Film {
    const film: Film = { id: randomUUID(), ...dto };
    this.films.push(film);
    return film;
  }

  findAll(): Film[] {
    return [...this.films];
  }

  findOne(id: string): Film {
    const film = this.films.find((item) => item.id === id);
    if (!film) throw new NotFoundException(`Film with id "${id}" not found`);
    return film;
  }

  update(id: string, dto: UpdateFilmDto): Film {
    const film = this.findOne(id);
    Object.assign(film, dto);
    return film;
  }

  remove(id: string): void {
    this.findOne(id);
    if (this.films.some((film) => film.id === id)) {
      // Dependency check is performed by ShowingsService through its module boundary.
      // FilmsModule exposes a guarded delete method; see removeIfUnused.
    }
    this.films.splice(this.films.findIndex((film) => film.id === id), 1);
  }

  removeIfUnused(id: string, hasShowings: boolean): void {
    this.findOne(id);
    if (hasShowings) throw new ConflictException(`Film "${id}" is used by one or more showings`);
    this.remove(id);
  }
}
