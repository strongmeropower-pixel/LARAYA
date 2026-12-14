import type { Fare } from "@/types/booking";

export const TAX_RATE = 0;

export function calculateFare(pricePerSeat: number, seats: number, taxRate: number = TAX_RATE): Fare {
  const quantity = Math.max(0, Math.floor(seats));
  const subtotal = roundCurrency(pricePerSeat * quantity);
  const taxes = roundCurrency(subtotal * taxRate);
  return { subtotal, taxes, total: roundCurrency(subtotal + taxes) };
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}
