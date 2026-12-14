import { describe, expect, it } from "vitest";

import { calculateFare, roundCurrency, TAX_RATE } from "../lib/booking/pricing";
import {
  generateReservationCode,
  isValidReservationCode,
  reservationDateKey,
} from "../lib/booking/code";
import {
  ALL_SEATS,
  getAvailableSeatCount,
  getFloorForSeat,
  getSeatRows,
  getTakenSeats,
  SEAT_FLOORS,
} from "../lib/booking/seats";
import {
  formatPhoneDisplay,
  isValidPassenger,
  normalizePassenger,
  normalizePhone,
  validatePassenger,
} from "../lib/booking/validation";
import { getTripsFor, getTripId, slugify } from "../lib/booking/trips";
import { addMinutesToTime, formatMoney, formatPrice } from "../lib/booking/format";
import type { Passenger } from "../types/booking";

const validPassenger: Passenger = {
  fullName: "Juan Pérez García",
  documentId: "V-12345678",
  phone: "0412 123 4567",
  email: "juan@email.com",
};

describe("pricing", () => {
  it("calculates the fare for a single seat", () => {
    expect(calculateFare(45, 1)).toEqual({ subtotal: 45, taxes: 0, total: 45 });
  });

  it("multiplies the price by the number of seats", () => {
    expect(calculateFare(45, 3)).toEqual({ subtotal: 135, taxes: 0, total: 135 });
  });

  it("applies taxes when a rate is provided", () => {
    const fare = calculateFare(45, 1, 0.16);
    expect(fare.subtotal).toBe(45);
    expect(fare.taxes).toBe(7.2);
    expect(fare.total).toBe(52.2);
  });

  it("never returns a negative quantity and rounds currency", () => {
    expect(calculateFare(45, -2).total).toBe(0);
    expect(roundCurrency(10.005)).toBe(10.01);
    expect(TAX_RATE).toBe(0);
  });
});

describe("reservation codes", () => {
  it("builds the first code for a date", () => {
    expect(generateReservationCode([], "2026-12-20")).toBe("LRX-20261220-001");
  });

  it("increments from the highest existing sequence", () => {
    const codes = ["LRX-20261220-001", "LRX-20261220-004", "LRX-20261219-009"];
    expect(generateReservationCode(codes, "2026-12-20")).toBe("LRX-20261220-005");
  });

  it("validates code format", () => {
    expect(isValidReservationCode("LRX-20261220-001")).toBe(true);
    expect(isValidReservationCode("LRX-2026-001")).toBe(false);
    expect(isValidReservationCode("ABC-20261220-001")).toBe(false);
    expect(reservationDateKey("2026-12-20")).toBe("20261220");
  });
});

describe("seat map", () => {
  it("has 40 seats split across two floors", () => {
    expect(ALL_SEATS).toHaveLength(40);
    expect(SEAT_FLOORS[0].seatNumbers).toHaveLength(20);
    expect(SEAT_FLOORS[1].seatNumbers[0]).toBe("21");
  });

  it("assigns floors and rows correctly", () => {
    expect(getFloorForSeat("06").id).toBe("upper");
    expect(getFloorForSeat("21").id).toBe("lower");
    expect(getSeatRows(SEAT_FLOORS[0])[0]).toEqual(["01", "02", "03", "04"]);
    expect(getSeatRows(SEAT_FLOORS[0])).toHaveLength(5);
  });

  it("keeps demo occupancy deterministic and merges reserved seats", () => {
    const tripId = getTripId("Maracaibo", "Maicao", "2026-12-20", "08:00");
    const first = getTakenSeats(tripId);
    const second = getTakenSeats(tripId);
    expect(first).toEqual(second);
    expect(first.length).toBeGreaterThan(0);
    expect(getTakenSeats(tripId, ["06"])).toContain("06");
    expect(getAvailableSeatCount(tripId, ["06"])).toBe(39 - first.length);
  });
});

describe("trips", () => {
  it("returns the three reference schedules with reference prices", () => {
    const trips = getTripsFor("Maracaibo", "Maicao", "2026-12-20");
    expect(trips.map((trip) => trip.departure)).toEqual(["06:00", "08:00", "14:00"]);
    expect(trips[0]).toMatchObject({ service: "Ejecutivo", price: 35 });
    expect(trips[1]).toMatchObject({ service: "Premium", price: 45, recommended: true });
    expect(trips[2]).toMatchObject({ service: "Ejecutivo", price: 35 });
    expect(trips[1].arrival).toBe("11:30");
  });

  it("builds stable trip ids and slugs", () => {
    expect(slugify("Mérida")).toBe("merida");
    expect(getTripId("Maracaibo", "Maicao", "2026-12-20", "08:00")).toBe(
      "maracaibo-maicao-2026-12-20-0800",
    );
  });
});

describe("passenger validation", () => {
  it("accepts the reference passenger", () => {
    expect(validatePassenger(validPassenger)).toEqual({});
    expect(isValidPassenger(validPassenger)).toBe(true);
  });

  it("rejects missing or malformed fields", () => {
    const errors = validatePassenger({
      fullName: "Juan",
      documentId: "12345678",
      phone: "12345",
      email: "juan@",
    });
    expect(errors.fullName).toBeDefined();
    expect(errors.documentId).toBeDefined();
    expect(errors.phone).toBeDefined();
    expect(errors.email).toBeDefined();
  });

  it("normalizes phone numbers and passenger data", () => {
    expect(normalizePhone("+58 412-123-4567")).toBe("04121234567");
    expect(normalizePhone("4121234567")).toBe("04121234567");
    expect(formatPhoneDisplay("04121234567")).toBe("0412 123 4567");
    expect(
      normalizePassenger({
        fullName: "  Juan   Pérez  ",
        documentId: " v-12345678 ",
        phone: "0412-123-4567",
        email: " JUAN@Email.com ",
      }),
    ).toEqual({
      fullName: "Juan Pérez",
      documentId: "V-12345678",
      phone: "0412 123 4567",
      email: "juan@email.com",
    });
  });
});

describe("formatting", () => {
  it("formats money and durations for the UI", () => {
    expect(formatMoney(45)).toBe("$45.00");
    expect(formatPrice(45)).toBe("$45 USD");
    expect(formatPrice(45.5)).toBe("$45.50 USD");
    expect(addMinutesToTime("06:00", 210)).toBe("09:30");
    expect(addMinutesToTime("23:30", 60)).toBe("00:30");
  });
});
