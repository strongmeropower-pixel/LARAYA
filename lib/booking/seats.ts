import type { SeatFloor } from "@/types/booking";

const UPPER_SEATS = Array.from({ length: 20 }, (_, index) => String(index + 1).padStart(2, "0"));
const LOWER_SEATS = Array.from({ length: 20 }, (_, index) => String(index + 21).padStart(2, "0"));

export const SEAT_FLOORS: SeatFloor[] = [
  { id: "upper", label: "Piso Superior", shortLabel: "Superior", seatNumbers: UPPER_SEATS },
  { id: "lower", label: "Piso Inferior", shortLabel: "Inferior", seatNumbers: LOWER_SEATS },
];

export const ALL_SEATS = [...UPPER_SEATS, ...LOWER_SEATS];

/** Splits a floor's 20 seats into 5 rows of four: [left A, left B, aisle, right C, right D]. */
export function getSeatRows(floor: SeatFloor): string[][] {
  return Array.from({ length: 5 }, (_, row) => floor.seatNumbers.slice(row * 4, row * 4 + 4));
}

export function getFloorForSeat(seat: string): SeatFloor {
  return seatNumberValue(seat) <= 20 ? SEAT_FLOORS[0] : SEAT_FLOORS[1];
}

export function seatNumberValue(seat: string): number {
  return Number.parseInt(seat, 10);
}

function hash(value: string): number {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) % 100000;
  }
  return result;
}

/**
 * Deterministic demo occupancy: roughly one in four seats is already taken for a given trip.
 * Reservations made in the app are merged on top by the booking context.
 */
export function isSeatTaken(tripId: string, seat: string): boolean {
  const value = hash(`${tripId}:${seat}`);
  return value % 4 === 0;
}

export function getTakenSeats(tripId: string, reservedSeats: string[] = []): string[] {
  const taken = new Set(reservedSeats);
  ALL_SEATS.forEach((seat) => {
    if (isSeatTaken(tripId, seat)) taken.add(seat);
  });
  return Array.from(taken).sort();
}

export function getAvailableSeatCount(tripId: string, reservedSeats: string[] = []): number {
  return ALL_SEATS.length - getTakenSeats(tripId, reservedSeats).length;
}
