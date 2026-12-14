export type BookingMode = "DIRECTA" | "SOLICITUD";

export type BookingStatus =
  | "PENDING_QUOTE"
  | "QUOTED"
  | "PENDING_PAYMENT"
  | "PAYMENT_REVIEW"
  | "CONFIRMED"
  | "DRIVER_ASSIGNED"
  | "PRE_TRIP_CHECK"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

export type DepositPercent = 30 | 50 | 100;

export const BOOKING_STATUS_LABELS_ES: Record<BookingStatus, string> = {
  PENDING_QUOTE: "Esperando cotización",
  QUOTED: "Cotizada",
  PENDING_PAYMENT: "Pendiente de pago",
  PAYMENT_REVIEW: "Pago en revisión",
  CONFIRMED: "Confirmada",
  DRIVER_ASSIGNED: "Chofer asignado",
  PRE_TRIP_CHECK: "Checklist pre-viaje",
  IN_PROGRESS: "En progreso",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
  REJECTED: "Rechazada",
};

export const ALLOWED_BOOKING_TRANSITIONS: Record<BookingStatus, readonly BookingStatus[]> = {
  PENDING_QUOTE: ["QUOTED", "CANCELLED", "REJECTED"],
  QUOTED: ["PENDING_PAYMENT", "CANCELLED", "REJECTED"],
  PENDING_PAYMENT: ["PAYMENT_REVIEW", "CANCELLED"],
  PAYMENT_REVIEW: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["DRIVER_ASSIGNED", "CANCELLED"],
  DRIVER_ASSIGNED: ["PRE_TRIP_CHECK", "CANCELLED"],
  PRE_TRIP_CHECK: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  REJECTED: [],
};

export function canTransitionBookingStatus(from: BookingStatus, to: BookingStatus): boolean {
  return ALLOWED_BOOKING_TRANSITIONS[from].includes(to);
}

const BLOCKING_STATUSES: ReadonlySet<BookingStatus> = new Set<BookingStatus>([
  "PENDING_PAYMENT",
  "PAYMENT_REVIEW",
  "CONFIRMED",
  "DRIVER_ASSIGNED",
  "PRE_TRIP_CHECK",
  "IN_PROGRESS",
]);

export interface BookingWindow {
  status: BookingStatus;
  startAt: Date;
  endAt: Date;
  paymentHoldExpiresAt?: Date | null;
}

export function isBookingBlockingVehicle(booking: BookingWindow, now: Date = new Date()): boolean {
  if (!BLOCKING_STATUSES.has(booking.status)) return false;
  if (
    booking.status === "PENDING_PAYMENT" &&
    booking.paymentHoldExpiresAt &&
    booking.paymentHoldExpiresAt.getTime() <= now.getTime()
  ) {
    return false;
  }
  return true;
}

export function hasDateOverlap(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date,
): boolean {
  return startA.getTime() < endB.getTime() && endA.getTime() > startB.getTime();
}

export interface VehicleCandidate {
  status: "ACTIVE" | "MAINTENANCE" | "INACTIVE";
  seatCapacity: number;
  luggageCapacity: number;
}

export interface AvailabilityRequest {
  passengers: number;
  luggage: number;
  startAt: Date;
  endAt: Date;
}

export function isVehicleAvailableForRequest(
  vehicle: VehicleCandidate,
  existingBookings: readonly BookingWindow[],
  request: AvailabilityRequest,
  now: Date = new Date(),
): boolean {
  if (vehicle.status !== "ACTIVE") return false;
  if (vehicle.seatCapacity < request.passengers) return false;
  if (vehicle.luggageCapacity < request.luggage) return false;

  return !existingBookings.some(
    (b) =>
      isBookingBlockingVehicle(b, now) &&
      hasDateOverlap(b.startAt, b.endAt, request.startAt, request.endAt),
  );
}

function toCents(amount: number | string): number {
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  return Math.round(numeric * 100);
}

function fromCents(cents: number): string {
  return (cents / 100).toFixed(2);
}

export interface DepositBreakdown {
  totalUsd: string;
  depositPercent: DepositPercent;
  depositUsd: string;
  balanceDueUsd: string;
}

export function calculateDepositBreakdown(
  totalUsd: number | string,
  depositPercent: DepositPercent,
): DepositBreakdown {
  const totalCents = toCents(totalUsd);
  const depositCents = Math.round((totalCents * depositPercent) / 100);
  const balanceCents = totalCents - depositCents;

  return {
    totalUsd: fromCents(totalCents),
    depositPercent,
    depositUsd: fromCents(depositCents),
    balanceDueUsd: fromCents(balanceCents),
  };
}

export interface BcvConversion {
  amountUsd: string;
  exchangeRateBcv: string;
  amountVes: string;
}

export function convertUsdToVesBcv(
  amountUsd: number | string,
  exchangeRateBcv: number | string,
): BcvConversion {
  const usdCents = toCents(amountUsd);
  const rateScaled = Math.round(Number(exchangeRateBcv) * 10000); // 4 decimals
  const vesCents = Math.round((usdCents * rateScaled) / 10000);

  return {
    amountUsd: fromCents(usdCents),
    exchangeRateBcv: (rateScaled / 10000).toFixed(4),
    amountVes: fromCents(vesCents),
  };
}

export interface TripExpensesSummary {
  fuelUsd: number | string;
  tollsUsd: number | string;
  perDiemUsd: number | string;
  otherUsd?: number | string;
}

export function calculateTripNetProfitUsd(
  totalCollectedUsd: number | string,
  expenses: TripExpensesSummary,
): string {
  const collectedCents = toCents(totalCollectedUsd);
  const totalExpensesCents =
    toCents(expenses.fuelUsd) +
    toCents(expenses.tollsUsd) +
    toCents(expenses.perDiemUsd) +
    toCents(expenses.otherUsd ?? 0);

  return fromCents(collectedCents - totalExpensesCents);
}
