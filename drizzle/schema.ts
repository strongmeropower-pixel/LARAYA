import {
  boolean,
  decimal,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow and RBAC.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 32 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "client", "driver", "dispatch", "admin"])
    .default("user")
    .notNull(),
  corporateAccountId: int("corporateAccountId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Corporate client accounts supporting 15/30-day credit billing.
 */
export const corporateAccounts = mysqlTable("corporate_accounts", {
  id: int("id").autoincrement().primaryKey(),
  companyName: varchar("companyName", { length: 160 }).notNull(),
  taxId: varchar("taxId", { length: 32 }).notNull().unique(), // RIF
  creditTermDays: int("creditTermDays").default(15).notNull(), // 15 or 30
  creditLimitUsd: decimal("creditLimitUsd", { precision: 12, scale: 2 }).default("0.00").notNull(),
  currentBalanceUsd: decimal("currentBalanceUsd", { precision: 12, scale: 2 })
    .default("0.00")
    .notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Fleet vehicles (+15 units: Sedans, SUVs/Minivans, Vans, Buses).
 */
export const vehicles = mysqlTable("vehicles", {
  id: int("id").autoincrement().primaryKey(),
  plate: varchar("plate", { length: 24 }).notNull().unique(),
  brand: varchar("brand", { length: 64 }).notNull(),
  model: varchar("model", { length: 64 }).notNull(),
  year: int("year").notNull(),
  category: mysqlEnum("category", ["SEDAN", "SUV_MINIVAN", "VAN", "BUS"]).notNull(),
  seatCapacity: int("seatCapacity").notNull(),
  luggageCapacity: int("luggageCapacity").notNull(),
  status: mysqlEnum("status", ["ACTIVE", "MAINTENANCE", "INACTIVE"]).default("ACTIVE").notNull(),
  odometerKm: int("odometerKm").default(0).notNull(),
  nextMaintenanceKm: int("nextMaintenanceKm").default(5000).notNull(),
  insuranceExpiresAt: timestamp("insuranceExpiresAt"),
  rcvExpiresAt: timestamp("rcvExpiresAt"),
  technicalInspectionExpiresAt: timestamp("technicalInspectionExpiresAt"),
  colombiaPermitExpiresAt: timestamp("colombiaPermitExpiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Registered drivers with document expiration tracking.
 */
export const drivers = mysqlTable("drivers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  documentId: varchar("documentId", { length: 32 }).notNull().unique(),
  licenseGrade: varchar("licenseGrade", { length: 32 }).notNull(),
  licenseExpiresAt: timestamp("licenseExpiresAt"),
  medicalCertExpiresAt: timestamp("medicalCertExpiresAt"),
  isAvailable: boolean("isAvailable").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Configurable service catalog (DIRECTA vs SOLICITUD).
 */
export const serviceCatalog = mysqlTable("service_catalog", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 48 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  bookingMode: mysqlEnum("bookingMode", ["DIRECTA", "SOLICITUD"]).notNull(),
  baseRateUsd: decimal("baseRateUsd", { precision: 12, scale: 2 }).default("0.00").notNull(),
  depositPercent: int("depositPercent").default(50).notNull(), // 30, 50, or 100
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Central bookings table with full 11-state lifecycle and anti-overbooking window.
 */
export const bookings = mysqlTable("bookings", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 32 }).notNull().unique(),
  clientUserId: int("clientUserId").notNull(),
  corporateAccountId: int("corporateAccountId"),
  serviceId: int("serviceId").notNull(),
  bookingMode: mysqlEnum("bookingMode", ["DIRECTA", "SOLICITUD"]).notNull(),
  status: mysqlEnum("status", [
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
  ])
    .default("PENDING_PAYMENT")
    .notNull(),
  originAddress: text("originAddress").notNull(),
  destinationAddress: text("destinationAddress").notNull(),
  flightNumber: varchar("flightNumber", { length: 32 }),
  passengersCount: int("passengersCount").default(1).notNull(),
  luggageCount: int("luggageCount").default(0).notNull(),
  startAt: timestamp("startAt").notNull(),
  endAt: timestamp("endAt").notNull(),
  paymentHoldExpiresAt: timestamp("paymentHoldExpiresAt"),
  vehicleId: int("vehicleId"),
  driverId: int("driverId"),
  assignedByUserId: int("assignedByUserId"),
  totalUsd: decimal("totalUsd", { precision: 12, scale: 2 }).default("0.00").notNull(),
  depositPercent: int("depositPercent").default(50).notNull(),
  depositUsd: decimal("depositUsd", { precision: 12, scale: 2 }).default("0.00").notNull(),
  balanceDueUsd: decimal("balanceDueUsd", { precision: 12, scale: 2 }).default("0.00").notNull(),
  shareToken: varchar("shareToken", { length: 64 }).unique(),
  clientRating: int("clientRating"),
  clientNotes: text("clientNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Direct-to-merchant payments with frozen BCV exchange rate for audit.
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  method: mysqlEnum("method", [
    "PAGO_MOVIL",
    "BANK_TRANSFER",
    "ZELLE",
    "BINANCE_USDT",
    "CASH",
    "CORPORATE_CREDIT",
  ]).notNull(),
  amountUsd: decimal("amountUsd", { precision: 12, scale: 2 }).notNull(),
  amountVes: decimal("amountVes", { precision: 12, scale: 2 }).notNull(),
  exchangeRateBcv: decimal("exchangeRateBcv", { precision: 12, scale: 4 }).notNull(),
  referenceCode: varchar("referenceCode", { length: 120 }),
  receiptUrl: text("receiptUrl"),
  status: mysqlEnum("status", ["PENDING", "APPROVED", "REJECTED"]).default("PENDING").notNull(),
  verifiedByUserId: int("verifiedByUserId"),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Mandatory pre-trip driver inspection with odometer and photos.
 */
export const preTripChecklists = mysqlTable("pre_trip_checklists", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull().unique(),
  driverId: int("driverId").notNull(),
  vehicleId: int("vehicleId").notNull(),
  tiresOk: boolean("tiresOk").default(false).notNull(),
  lightsAndBrakesOk: boolean("lightsAndBrakesOk").default(false).notNull(),
  oilAndWaterOk: boolean("oilAndWaterOk").default(false).notNull(),
  acOk: boolean("acOk").default(false).notNull(),
  documentsOk: boolean("documentsOk").default(false).notNull(),
  odometerKm: int("odometerKm").notNull(),
  photoUrls: json("photoUrls").$type<string[]>().notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * Driver trip expenses with mandatory receipt photo for net profit calculation.
 */
export const tripExpenses = mysqlTable("trip_expenses", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  driverId: int("driverId").notNull(),
  category: mysqlEnum("category", ["FUEL", "TOLLS", "PER_DIEM", "OTHER"]).notNull(),
  amountUsd: decimal("amountUsd", { precision: 12, scale: 2 }).notNull(),
  receiptPhotoUrl: text("receiptPhotoUrl").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/**
 * Offline-resilient GPS telemetry breadcrumbs synchronized in chronological order.
 */
export const gpsBreadcrumbs = mysqlTable("gps_breadcrumbs", {
  id: int("id").autoincrement().primaryKey(),
  bookingId: int("bookingId").notNull(),
  driverId: int("driverId").notNull(),
  vehicleId: int("vehicleId").notNull(),
  lat: decimal("lat", { precision: 10, scale: 7 }).notNull(),
  lng: decimal("lng", { precision: 10, scale: 7 }).notNull(),
  speedKmh: decimal("speedKmh", { precision: 6, scale: 2 }),
  headingDeg: decimal("headingDeg", { precision: 5, scale: 2 }),
  recordedAt: timestamp("recordedAt").notNull(),
  syncedAt: timestamp("syncedAt").defaultNow().notNull(),
});
