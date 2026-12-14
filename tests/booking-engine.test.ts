import { describe, expect, it } from "vitest";

import {
  calculateDepositBreakdown,
  calculateTripNetProfitUsd,
  canTransitionBookingStatus,
  convertUsdToVesBcv,
  isVehicleAvailableForRequest,
  type BookingWindow,
  type VehicleCandidate,
} from "../shared/booking-engine";

describe("La Raya Express — Booking State Machine", () => {
  it("allows valid lifecycle transitions for SOLICITUD and DIRECTA flows", () => {
    expect(canTransitionBookingStatus("PENDING_QUOTE", "QUOTED")).toBe(true);
    expect(canTransitionBookingStatus("QUOTED", "PENDING_PAYMENT")).toBe(true);
    expect(canTransitionBookingStatus("PENDING_PAYMENT", "PAYMENT_REVIEW")).toBe(true);
    expect(canTransitionBookingStatus("PAYMENT_REVIEW", "CONFIRMED")).toBe(true);
    expect(canTransitionBookingStatus("CONFIRMED", "DRIVER_ASSIGNED")).toBe(true);
    expect(canTransitionBookingStatus("DRIVER_ASSIGNED", "PRE_TRIP_CHECK")).toBe(true);
    expect(canTransitionBookingStatus("PRE_TRIP_CHECK", "IN_PROGRESS")).toBe(true);
    expect(canTransitionBookingStatus("IN_PROGRESS", "COMPLETED")).toBe(true);
  });

  it("blocks invalid skips and transitions out of terminal states", () => {
    expect(canTransitionBookingStatus("PENDING_PAYMENT", "IN_PROGRESS")).toBe(false);
    expect(canTransitionBookingStatus("COMPLETED", "CANCELLED")).toBe(false);
    expect(canTransitionBookingStatus("CANCELLED", "CONFIRMED")).toBe(false);
    expect(canTransitionBookingStatus("REJECTED", "CONFIRMED")).toBe(false);
  });
});

describe("La Raya Express — Anti-Overbooking Availability", () => {
  const van: VehicleCandidate = {
    status: "ACTIVE",
    seatCapacity: 15,
    luggageCapacity: 12,
  };

  const now = new Date("2026-12-14T12:00:00Z");

  it("rejects vehicles in maintenance or under capacity", () => {
    const request = {
      passengers: 10,
      luggage: 8,
      startAt: new Date("2026-12-15T08:00:00Z"),
      endAt: new Date("2026-12-15T18:00:00Z"),
    };

    expect(
      isVehicleAvailableForRequest({ ...van, status: "MAINTENANCE" }, [], request, now),
    ).toBe(false);
    expect(
      isVehicleAvailableForRequest({ ...van, seatCapacity: 7 }, [], request, now),
    ).toBe(false);
    expect(
      isVehicleAvailableForRequest({ ...van, luggageCapacity: 4 }, [], request, now),
    ).toBe(false);
  });

  it("blocks overlapping CONFIRMED bookings and allows non-overlapping windows", () => {
    const existing: BookingWindow[] = [
      {
        status: "CONFIRMED",
        startAt: new Date("2026-12-15T08:00:00Z"),
        endAt: new Date("2026-12-15T16:00:00Z"),
      },
    ];

    expect(
      isVehicleAvailableForRequest(
        van,
        existing,
        {
          passengers: 8,
          luggage: 6,
          startAt: new Date("2026-12-15T14:00:00Z"),
          endAt: new Date("2026-12-15T20:00:00Z"),
        },
        now,
      ),
    ).toBe(false);

    expect(
      isVehicleAvailableForRequest(
        van,
        existing,
        {
          passengers: 8,
          luggage: 6,
          startAt: new Date("2026-12-15T16:00:00Z"),
          endAt: new Date("2026-12-15T20:00:00Z"),
        },
        now,
      ),
    ).toBe(true);
  });

  it("releases vehicle when PENDING_PAYMENT TTL hold has expired", () => {
    const expiredHold: BookingWindow[] = [
      {
        status: "PENDING_PAYMENT",
        startAt: new Date("2026-12-15T08:00:00Z"),
        endAt: new Date("2026-12-15T16:00:00Z"),
        paymentHoldExpiresAt: new Date("2026-12-14T11:30:00Z"),
      },
    ];

    expect(
      isVehicleAvailableForRequest(
        van,
        expiredHold,
        {
          passengers: 8,
          luggage: 6,
          startAt: new Date("2026-12-15T10:00:00Z"),
          endAt: new Date("2026-12-15T14:00:00Z"),
        },
        now,
      ),
    ).toBe(true);
  });
});

describe("La Raya Express — Financial Engine (BCV & Net Profit)", () => {
  it("calculates exact 30%, 50%, and 100% deposit breakdowns without float drift", () => {
    expect(calculateDepositBreakdown(180, 30)).toEqual({
      totalUsd: "180.00",
      depositPercent: 30,
      depositUsd: "54.00",
      balanceDueUsd: "126.00",
    });

    expect(calculateDepositBreakdown("199.99", 50)).toEqual({
      totalUsd: "199.99",
      depositPercent: 50,
      depositUsd: "100.00",
      balanceDueUsd: "99.99",
    });

    expect(calculateDepositBreakdown(250, 100)).toEqual({
      totalUsd: "250.00",
      depositPercent: 100,
      depositUsd: "250.00",
      balanceDueUsd: "0.00",
    });
  });

  it("converts USD to VES using a 4-decimal BCV exchange rate", () => {
    expect(convertUsdToVesBcv(100, 52.3456)).toEqual({
      amountUsd: "100.00",
      exchangeRateBcv: "52.3456",
      amountVes: "5234.56",
    });
  });

  it("computes real net profit per trip after fuel, tolls, and per diem", () => {
    expect(
      calculateTripNetProfitUsd(350, {
        fuelUsd: 45.5,
        tollsUsd: 12.25,
        perDiemUsd: 30,
      }),
    ).toBe("262.25");
  });
});
