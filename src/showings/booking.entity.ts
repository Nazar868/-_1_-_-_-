import { Seat } from '../halls/hall.entity';

export interface Booking {
  id: string;
  showingId: string;
  seats: Seat[];
  totalPrice: number;
}
