import type {
  AssignedTrip,
  Driver,
  MaintenanceRecord,
  Passenger,
  Reservation,
  Vehicle,
} from "@/types/booking";

export function createSeedAssignedTrips(): AssignedTrip[] {
  const today = todayISO();
  const trips = getTripsFor("Maracaibo", "Maicao", today);
  
  return [
    {
      id: "at-1",
      trip: trips[1], // 08:00 Premium
      vehicle: SEED_VEHICLES[0],
      driverId: "drv-1",
      status: "Asignado",
      passengersCount: 32,
      expenses: [],
    },
    {
      id: "at-2",
      trip: getTripsFor("Caracas", "Maracaibo", addDays(today, 1))[0],
      vehicle: SEED_VEHICLES[1],
      driverId: "drv-1",
      status: "Asignado",
      passengersCount: 0,
      expenses: [],
    }
  ];
}
import { addDays, todayISO } from "@/lib/booking/format";
import { generateReservationCode } from "@/lib/booking/code";
import { getTripsFor } from "@/lib/booking/trips";

export const DEMO_PASSENGER: Passenger = {
  fullName: "Juan Pérez García",
  documentId: "V-12345678",
  phone: "0412 123 4567",
  email: "juan@email.com",
};

export const DEMO_UPCOMING_DATE = addDays(todayISO(), 6);

export function createSeedReservations(): Reservation[] {
  const today = todayISO();
  const upcomingDate = addDays(today, 6);
  const historyDate = addDays(today, -16);
  const upcomingTrip = getTripsFor("Maracaibo", "Maicao", upcomingDate)[2];
  const historyTrip = getTripsFor("Caracas", "Maracaibo", historyDate)[1];

  return [
    {
      id: "seed-upcoming",
      code: generateReservationCode([], upcomingDate),
      trip: upcomingTrip,
      seats: ["18"],
      passenger: DEMO_PASSENGER,
      paymentMethod: "card",
      subtotal: upcomingTrip.price,
      taxes: 0,
      total: upcomingTrip.price,
      createdAt: new Date().toISOString(),
      status: "Confirmada",
    },
    {
      id: "seed-history",
      code: generateReservationCode([], historyDate),
      trip: historyTrip,
      seats: ["04"],
      passenger: DEMO_PASSENGER,
      paymentMethod: "transfer",
      subtotal: historyTrip.price,
      taxes: 0,
      total: historyTrip.price,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      status: "Completada",
    },
  ];
}

export const SEED_VEHICLES: Vehicle[] = [
  // Buses y Minibuses
  { id: "veh-1", plate: "BSC-001", model: "Busscar / Scania Panorámico DD (Autobús de Lujo)", type: "Bus", capacity: 50, status: "Disponible" },
  { id: "veh-2", plate: "MPS-002", model: "Marcopolo Senior (Bus Mediano)", type: "Bus", capacity: 32, status: "En ruta" },
  { id: "veh-3", plate: "TYC-003", model: "Toyota Coaster (Minibús / Coaster)", type: "Bus", capacity: 26, status: "Disponible" },

  // Vans
  { id: "veh-4", plate: "FDT-004", model: "Ford Transit (Van Ejecutiva)", type: "Van", capacity: 15, status: "Disponible" },
  { id: "veh-5", plate: "CVE-005", model: "Chevrolet Express (Van de Pasajeros)", type: "Van", capacity: 15, status: "En ruta" },

  // Minivans y SUVs
  { id: "veh-6", plate: "TYS-006", model: "Toyota Sienna (Minivan Familiar)", type: "SUV", capacity: 8, status: "Disponible" },
  { id: "veh-7", plate: "CHT-007", model: "Chevrolet Tahoe (SUV Premium)", type: "SUV", capacity: 7, status: "Disponible" },
  { id: "veh-8", plate: "FDE-008", model: "Ford Explorer (SUV Familiar)", type: "SUV", capacity: 7, status: "En ruta" },
  { id: "veh-9", plate: "TY4-009", model: "Toyota 4Runner (SUV Todo Terreno)", type: "SUV", capacity: 7, status: "Disponible" },
  { id: "veh-10", plate: "HYS-010", model: "Hyundai Santa Fe (SUV Compacto)", type: "SUV", capacity: 5, status: "En mantenimiento" },

  // Sedanes Ejecutivos
  { id: "veh-11", plate: "TRC-011", model: "Toyota Corolla (Sedán Ejecutivo)", type: "Sedán", capacity: 5, status: "Disponible" },
  { id: "veh-12", plate: "NSS-012", model: "Nissan Sentra (Sedán Ejecutivo)", type: "Sedán", capacity: 5, status: "Disponible" },
];

export const SEED_DRIVERS: Driver[] = [
  { id: "drv-1", name: "Luis Rodríguez", license: "5ta · 12.345.678", phone: "+58 414-555-1020", status: "Activo" },
  { id: "drv-2", name: "Ana Pérez", license: "4ta · 15.882.301", phone: "+58 424-555-8821", status: "Activo" },
  { id: "drv-3", name: "José Ramírez", license: "5ta · 9.771.204", phone: "+58 412-555-3390", status: "Descanso" },
];

export const SEED_MAINTENANCE: MaintenanceRecord[] = [
  {
    id: "mnt-1",
    plate: "AAB-125",
    model: "Volvo",
    type: "Cambio de frenos",
    date: addDays(todayISO(), 4),
    status: "En taller",
  },
  {
    id: "mnt-2",
    plate: "AAB-124",
    model: "Mercedes Benz",
    type: "Servicio preventivo",
    date: addDays(todayISO(), 8),
    status: "Programado",
  },
  {
    id: "mnt-3",
    plate: "AAB-123",
    model: "Marcopolo G7",
    type: "Rotación de cauchos",
    date: addDays(todayISO(), -4),
    status: "Completado",
  },
];

export const ADMIN_METRICS = [
  { id: "revenue", label: "Ingresos del día", value: "$12,580", delta: "+12%" },
  { id: "bookings", label: "Reservas del día", value: "245", delta: "+8%" },
  { id: "passengers", label: "Pasajeros", value: "1,890", delta: "+15%" },
  { id: "occupancy", label: "Ocupación", value: "92%", delta: "+5%" },
];

export const SALES_SERIES = [
  { month: "Ene", value: 6200 },
  { month: "Feb", value: 7400 },
  { month: "Mar", value: 6900 },
  { month: "Abr", value: 8600 },
  { month: "May", value: 9800 },
  { month: "Jun", value: 11600 },
];

export const RECENT_ACTIVITY = [
  {
    id: "act-1",
    title: "Nueva reserva · Maracaibo → Maicao",
    detail: "Pasajero Juan Pérez García",
    time: "10:24",
    type: "booking" as const,
  },
  {
    id: "act-2",
    title: "Salida de bus #245",
    detail: "Unidad AAB-123 · 32 pasajeros",
    time: "10:15",
    type: "departure" as const,
  },
  {
    id: "act-3",
    title: "Pago recibido $45.00",
    detail: "Método: tarjeta de crédito",
    time: "09:50",
    type: "payment" as const,
  },
  {
    id: "act-4",
    title: "Mantenimiento programado",
    detail: "AAB-124 · servicio preventivo",
    time: "09:20",
    type: "maintenance" as const,
  },
];
