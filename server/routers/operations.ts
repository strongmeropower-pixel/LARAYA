import { TRPCError } from "@trpc/server";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";

import {
  bookings,
  gpsBreadcrumbs,
  payments,
  preTripChecklists,
  tripExpenses,
  vehicles,
} from "../../drizzle/schema";
import {
  calculateDepositBreakdown,
  canTransitionBookingStatus,
  convertUsdToVesBcv,
  isVehicleAvailableForRequest,
  type BookingStatus,
  type DepositPercent,
} from "../../shared/booking-engine";
import { getDb } from "../db";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";

const bookingStatusSchema = z.enum([
  "PENDING_QUOTE",
  "QUOTED",
  "PENDING_PAYMENT",
  "PAYMENT_REVIEW",
  "CONFIRMED",
  "DRIVER_ASSIGNED",
  "PRE_TRIP_CHECK",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
]);

const paymentMethodSchema = z.enum([
  "PAGO_MOVIL",
  "BANK_TRANSFER",
  "ZELLE",
  "BINANCE_USDT",
  "CASH",
  "CORPORATE_CREDIT",
]);

function requireDispatchOrAdmin(role: string) {
  if (role !== "admin" && role !== "dispatch") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Solo Despacho o Administración puede ejecutar esta operación.",
    });
  }
}

async function requireDb() {
  const db = await getDb();
  if (!db) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Base de datos no disponible en este entorno.",
    });
  }
  return db;
}

export const quotesRouter = router({
  estimate: publicProcedure
    .input(
      z.object({
        totalUsd: z.number().positive(),
        depositPercent: z.union([z.literal(30), z.literal(50), z.literal(100)]).default(50),
        exchangeRateBcv: z.number().positive(),
      }),
    )
    .query(({ input }) => {
      const breakdown = calculateDepositBreakdown(
        input.totalUsd,
        input.depositPercent as DepositPercent,
      );
      const depositBcv = convertUsdToVesBcv(breakdown.depositUsd, input.exchangeRateBcv);
      const totalBcv = convertUsdToVesBcv(breakdown.totalUsd, input.exchangeRateBcv);

      return {
        ...breakdown,
        exchangeRateBcv: depositBcv.exchangeRateBcv,
        depositVes: depositBcv.amountVes,
        totalVes: totalBcv.amountVes,
      };
    }),

  checkAvailability: publicProcedure
    .input(
      z.object({
        passengers: z.number().int().min(1),
        luggage: z.number().int().min(0).default(0),
        startAt: z.coerce.date(),
        endAt: z.coerce.date(),
      }),
    )
    .query(async ({ input }) => {
      if (input.endAt <= input.startAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "La fecha de fin debe ser posterior a la fecha de inicio.",
        });
      }

      const db = await requireDb();
      const allVehicles = await db.select().from(vehicles);
      const activeBookings = await db
        .select()
        .from(bookings)
        .where(
          inArray(bookings.status, [
            "PENDING_PAYMENT",
            "PAYMENT_REVIEW",
            "CONFIRMED",
            "DRIVER_ASSIGNED",
            "PRE_TRIP_CHECK",
            "IN_PROGRESS",
          ]),
        );

      const now = new Date();
      return allVehicles.filter((vehicle) => {
        const vehicleBookings = activeBookings
          .filter((b) => b.vehicleId === vehicle.id)
          .map((b) => ({
            status: b.status as BookingStatus,
            startAt: b.startAt,
            endAt: b.endAt,
            paymentHoldExpiresAt: b.paymentHoldExpiresAt,
          }));

        return isVehicleAvailableForRequest(
          {
            status: vehicle.status,
            seatCapacity: vehicle.seatCapacity,
            luggageCapacity: vehicle.luggageCapacity,
          },
          vehicleBookings,
          input,
          now,
        );
      });
    }),
});

export const bookingsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        serviceId: z.number().int().positive(),
        bookingMode: z.enum(["DIRECTA", "SOLICITUD"]),
        originAddress: z.string().min(3),
        destinationAddress: z.string().min(3),
        flightNumber: z.string().max(32).optional(),
        passengersCount: z.number().int().min(1),
        luggageCount: z.number().int().min(0).default(0),
        startAt: z.coerce.date(),
        endAt: z.coerce.date(),
        vehicleId: z.number().int().positive().optional(),
        totalUsd: z.number().nonnegative().default(0),
        depositPercent: z.union([z.literal(30), z.literal(50), z.literal(100)]).default(50),
        clientNotes: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = await requireDb();
      const initialStatus: BookingStatus =
        input.bookingMode === "SOLICITUD" ? "PENDING_QUOTE" : "PENDING_PAYMENT";
      const breakdown = calculateDepositBreakdown(
        input.totalUsd,
        input.depositPercent as DepositPercent,
      );
      const code = `LR-${Date.now().toString(36).toUpperCase()}`;
      const holdExpires =
        initialStatus === "PENDING_PAYMENT" ? new Date(Date.now() + 30 * 60 * 1000) : null;

      await db.insert(bookings).values({
        code,
        clientUserId: ctx.user.id,
        serviceId: input.serviceId,
        bookingMode: input.bookingMode,
        status: initialStatus,
        originAddress: input.originAddress,
        destinationAddress: input.destinationAddress,
        flightNumber: input.flightNumber,
        passengersCount: input.passengersCount,
        luggageCount: input.luggageCount,
        startAt: input.startAt,
        endAt: input.endAt,
        paymentHoldExpiresAt: holdExpires,
        vehicleId: input.vehicleId,
        totalUsd: breakdown.totalUsd,
        depositPercent: breakdown.depositPercent,
        depositUsd: breakdown.depositUsd,
        balanceDueUsd: breakdown.balanceDueUsd,
        clientNotes: input.clientNotes,
      });

      return { code, status: initialStatus, ...breakdown };
    }),

  transitionStatus: protectedProcedure
    .input(
      z.object({
        bookingId: z.number().int().positive(),
        nextStatus: bookingStatusSchema,
      }),
    )
    .mutation(async ({ input }) => {
      const db = await requireDb();
      const [existing] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, input.bookingId))
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Reserva no encontrada." });
      }

      if (!canTransitionBookingStatus(existing.status as BookingStatus, input.nextStatus)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Transición inválida de ${existing.status} a ${input.nextStatus}.`,
        });
      }

      await db
        .update(bookings)
        .set({ status: input.nextStatus })
        .where(eq(bookings.id, input.bookingId));

      return { bookingId: input.bookingId, status: input.nextStatus };
    }),

  assignUnitAndDriver: protectedProcedure
    .input(
      z.object({
        bookingId: z.number().int().positive(),
        vehicleId: z.number().int().positive(),
        driverId: z.number().int().positive(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      requireDispatchOrAdmin(ctx.user.role);
      const db = await requireDb();

      return db.transaction(async (tx) => {
        const [booking] = await tx
          .select()
          .from(bookings)
          .where(eq(bookings.id, input.bookingId))
          .limit(1);

        if (!booking) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Reserva no encontrada." });
        }

        await tx
          .update(bookings)
          .set({
            vehicleId: input.vehicleId,
            driverId: input.driverId,
            assignedByUserId: ctx.user.id,
            status: "DRIVER_ASSIGNED",
          })
          .where(eq(bookings.id, input.bookingId));

        return {
          bookingId: input.bookingId,
          vehicleId: input.vehicleId,
          driverId: input.driverId,
          assignedByUserId: ctx.user.id,
          status: "DRIVER_ASSIGNED" as const,
        };
      });
    }),
});

export const paymentsRouter = router({
  submitReceipt: protectedProcedure
    .input(
      z.object({
        bookingId: z.number().int().positive(),
        method: paymentMethodSchema,
        amountUsd: z.number().positive(),
        exchangeRateBcv: z.number().positive(),
        referenceCode: z.string().min(3).max(120).optional(),
        receiptUrl: z.string().url().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const db = await requireDb();
      const bcv = convertUsdToVesBcv(input.amountUsd, input.exchangeRateBcv);

      await db.transaction(async (tx) => {
        await tx.insert(payments).values({
          bookingId: input.bookingId,
          method: input.method,
          amountUsd: bcv.amountUsd,
          amountVes: bcv.amountVes,
          exchangeRateBcv: bcv.exchangeRateBcv,
          referenceCode: input.referenceCode,
          receiptUrl: input.receiptUrl,
          status: "PENDING",
        });

        await tx
          .update(bookings)
          .set({ status: "PAYMENT_REVIEW" })
          .where(eq(bookings.id, input.bookingId));
      });

      return { bookingId: input.bookingId, status: "PAYMENT_REVIEW" as const, ...bcv };
    }),

  verify: protectedProcedure
    .input(
      z.object({
        paymentId: z.number().int().positive(),
        decision: z.enum(["APPROVED", "REJECTED"]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      requireDispatchOrAdmin(ctx.user.role);
      const db = await requireDb();

      return db.transaction(async (tx) => {
        const [payment] = await tx
          .select()
          .from(payments)
          .where(eq(payments.id, input.paymentId))
          .limit(1);

        if (!payment) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Pago no encontrado." });
        }

        const nextBookingStatus: BookingStatus =
          input.decision === "APPROVED" ? "CONFIRMED" : "REJECTED";

        await tx
          .update(payments)
          .set({
            status: input.decision,
            verifiedByUserId: ctx.user.id,
            verifiedAt: new Date(),
          })
          .where(eq(payments.id, input.paymentId));

        await tx
          .update(bookings)
          .set({ status: nextBookingStatus })
          .where(eq(bookings.id, payment.bookingId));

        return {
          paymentId: input.paymentId,
          bookingId: payment.bookingId,
          decision: input.decision,
          bookingStatus: nextBookingStatus,
          verifiedByUserId: ctx.user.id,
        };
      });
    }),
});

export const driverRouter = router({
  submitPreTripChecklist: protectedProcedure
    .input(
      z.object({
        bookingId: z.number().int().positive(),
        driverId: z.number().int().positive(),
        vehicleId: z.number().int().positive(),
        tiresOk: z.boolean(),
        lightsAndBrakesOk: z.boolean(),
        oilAndWaterOk: z.boolean(),
        acOk: z.boolean(),
        documentsOk: z.boolean(),
        odometerKm: z.number().int().nonnegative(),
        photoUrls: z.array(z.string().url()).min(1),
        notes: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const db = await requireDb();

      await db.transaction(async (tx) => {
        await tx.insert(preTripChecklists).values({
          bookingId: input.bookingId,
          driverId: input.driverId,
          vehicleId: input.vehicleId,
          tiresOk: input.tiresOk,
          lightsAndBrakesOk: input.lightsAndBrakesOk,
          oilAndWaterOk: input.oilAndWaterOk,
          acOk: input.acOk,
          documentsOk: input.documentsOk,
          odometerKm: input.odometerKm,
          photoUrls: input.photoUrls,
          notes: input.notes,
        });

        await tx
          .update(vehicles)
          .set({ odometerKm: input.odometerKm })
          .where(eq(vehicles.id, input.vehicleId));

        await tx
          .update(bookings)
          .set({ status: "PRE_TRIP_CHECK" })
          .where(eq(bookings.id, input.bookingId));
      });

      return { bookingId: input.bookingId, status: "PRE_TRIP_CHECK" as const };
    }),

  recordExpense: protectedProcedure
    .input(
      z.object({
        bookingId: z.number().int().positive(),
        driverId: z.number().int().positive(),
        category: z.enum(["FUEL", "TOLLS", "PER_DIEM", "OTHER"]),
        amountUsd: z.number().positive(),
        receiptPhotoUrl: z.string().url(),
        notes: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const db = await requireDb();
      const formattedUsd = input.amountUsd.toFixed(2);

      await db.insert(tripExpenses).values({
        bookingId: input.bookingId,
        driverId: input.driverId,
        category: input.category,
        amountUsd: formattedUsd,
        receiptPhotoUrl: input.receiptPhotoUrl,
        notes: input.notes,
      });

      return { bookingId: input.bookingId, amountUsd: formattedUsd };
    }),

  syncGpsBatch: protectedProcedure
    .input(
      z.object({
        bookingId: z.number().int().positive(),
        driverId: z.number().int().positive(),
        vehicleId: z.number().int().positive(),
        points: z
          .array(
            z.object({
              lat: z.number().min(-90).max(90),
              lng: z.number().min(-180).max(180),
              speedKmh: z.number().nonnegative().optional(),
              headingDeg: z.number().min(0).max(360).optional(),
              recordedAt: z.coerce.date(),
            }),
          )
          .min(1),
      }),
    )
    .mutation(async ({ input }) => {
      const db = await requireDb();
      const sorted = [...input.points].sort(
        (a, b) => a.recordedAt.getTime() - b.recordedAt.getTime(),
      );

      await db.insert(gpsBreadcrumbs).values(
        sorted.map((p) => ({
          bookingId: input.bookingId,
          driverId: input.driverId,
          vehicleId: input.vehicleId,
          lat: p.lat.toFixed(7),
          lng: p.lng.toFixed(7),
          speedKmh: p.speedKmh !== undefined ? p.speedKmh.toFixed(2) : null,
          headingDeg: p.headingDeg !== undefined ? p.headingDeg.toFixed(2) : null,
          recordedAt: p.recordedAt,
        })),
      );

      return { syncedCount: sorted.length };
    }),
});
