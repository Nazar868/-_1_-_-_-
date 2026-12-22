import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({ example: 'film-uuid' })
  @IsString()
  @IsNotEmpty()
  filmId: string;

  @ApiProperty({ example: 'hall-uuid' })
  @IsString()
  @IsNotEmpty()
  hallId: string;

  @ApiProperty({ example: '2030-06-15T18:30:00.000Z', format: 'date-time' })
  @IsDateString({ strict: true })
  startsAt: string;

  @ApiProperty({ example: 12500, minimum: 1, description: 'Ціна у копійках' })
  @IsInt()
  @Min(1)
  price: number;
}
