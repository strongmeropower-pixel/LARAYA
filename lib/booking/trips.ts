import type { City, ServiceType, Trip } from "@/types/booking";

import { addMinutesToTime } from "./format";

export const CITIES: City[] = [
  { id: "maracaibo", name: "Maracaibo", state: "Zulia" },
  { id: "maicao", name: "Maicao", state: "La Guajira" },
  { id: "caracas", name: "Caracas", state: "Distrito Capital" },
  { id: "valencia", name: "Valencia", state: "Carabobo" },
  { id: "barquisimeto", name: "Barquisimeto", state: "Lara" },
  { id: "maracay", name: "Maracay", state: "Aragua" },
  { id: "merida", name: "Mérida", state: "Mérida" },
];

interface RouteConfig {
  durationMin: number;
  executive: number;
  premium: number;
}

const ROUTES: Record<string, RouteConfig> = {
  "maracaibo|maicao": { durationMin: 210, executive: 35, premium: 45 },
  "maicao|maracaibo": { durationMin: 210, executive: 35, premium: 45 },
  "caracas|maracaibo": { durationMin: 600, executive: 55, premium: 65 },
  "maracaibo|caracas": { durationMin: 600, executive: 55, premium: 65 },
  "valencia|maracaibo": { durationMin: 540, executive: 50, premium: 60 },
  "maracaibo|valencia": { durationMin: 540, executive: 50, premium: 60 },
  "barquisimeto|caracas": { durationMin: 330, executive: 40, premium: 50 },
  "caracas|barquisimeto": { durationMin: 330, executive: 40, premium: 50 },
  "maracaibo|merida": { durationMin: 420, executive: 45, premium: 55 },
  "merida|maracaibo": { durationMin: 420, executive: 45, premium: 55 },
};

const DEFAULT_ROUTE: RouteConfig = { durationMin: 300, executive: 40, premium: 50 };

interface ScheduleSlot {
  departure: string;
  service: ServiceType;
  recommended?: boolean;
  seatsAvailable: number;
}

const SCHEDULE: ScheduleSlot[] = [
  { departure: "06:00", service: "Ejecutivo", seatsAvailable: 32 },
  { departure: "08:00", service: "Premium", recommended: true, seatsAvailable: 28 },
  { departure: "14:00", service: "Ejecutivo", seatsAvailable: 40 },
];

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getRouteConfig(origin: string, destination: string): RouteConfig {
  return ROUTES[`${slugify(origin)}|${slugify(destination)}`] ?? DEFAULT_ROUTE;
}

export function getTripId(origin: string, destination: string, date: string, departure: string): string {
  return `${slugify(origin)}-${slugify(destination)}-${date}-${departure.replace(":", "")}`;
}

export function getTripsFor(origin: string, destination: string, date: string): Trip[] {
  const config = getRouteConfig(origin, destination);
  return SCHEDULE.map((slot) => ({
    id: getTripId(origin, destination, date, slot.departure),
    origin,
    destination,
    date,
    departure: slot.departure,
    arrival: addMinutesToTime(slot.departure, config.durationMin),
    durationMin: config.durationMin,
    service: slot.service,
    price: slot.service === "Premium" ? config.premium : config.executive,
    seatsAvailable: slot.seatsAvailable,
    recommended: slot.recommended,
  }));
}

export function findTrip(trips: Trip[], departure: string): Trip | undefined {
  return trips.find((trip) => trip.departure === departure);
}

export function getCity(name: string): City | undefined {
  return CITIES.find((city) => city.name.toLowerCase() === name.toLowerCase());
}
