export type ServiceType = "Ejecutivo" | "Premium";

export type PaymentMethod = "card" | "mobile" | "transfer";

export type ReservationStatus = "Confirmada" | "Completada" | "Cancelada";

export type VehicleStatus = "En ruta" | "Disponible" | "En mantenimiento";

export type DriverStatus = "Activo" | "Descanso";

export type MaintenanceStatus = "Programado" | "En taller" | "Completado";

export type TripExecutionStatus =
  | "Pendiente de aceptar"
  | "Asignado"
  | "Checklist"
  | "En progreso"
  | "Finalizado"
  | "Cancelado";

export type DispatchStatus =
  | "Pendiente de despacho"
  | "Enviado al conductor"
  | "Rechazado";

export interface DispatchRequest {
  id: string;
  reservationCode: string;
  clientName: string;
  trip: Trip;
  vehicle: Vehicle;
  passengersCount: number;
  totalUsd: number;
  status: DispatchStatus;
  assignedDriverName?: string;
  createdAt: string;
}

export interface AssignedTrip {
  id: string;
  trip: Trip;
  vehicle: Vehicle;
  driverId: string;
  status: TripExecutionStatus;
  passengersCount: number;
  checkCompletedAt?: string;
  startedAt?: string;
  completedAt?: string;
  expenses?: TripExpense[];
}

export interface TripExpense {
  id: string;
  category: string;
  amount: number;
  detail: string;
  time: string;
}

export interface City {
  id: string;
  name: string;
  state: string;
}

export interface Trip {
  id: string;
  origin: string;
  destination: string;
  date: string;
  departure: string;
  arrival: string;
  durationMin: number;
  service: ServiceType;
  price: number;
  seatsAvailable: number;
  recommended?: boolean;
}

export interface Passenger {
  fullName: string;
  documentId: string;
  phone: string;
  email: string;
}

export interface PassengerErrors {
  fullName?: string;
  documentId?: string;
  phone?: string;
  email?: string;
}

export interface Fare {
  subtotal: number;
  taxes: number;
  total: number;
}

export interface Reservation {
  id: string;
  code: string;
  trip: Trip;
  seats: string[];
  passenger: Passenger;
  paymentMethod: PaymentMethod;
  subtotal: number;
  taxes: number;
  total: number;
  createdAt: string;
  status: ReservationStatus;
}

export type VehicleType = "Sedán" | "SUV" | "Van" | "Bus";

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  type: VehicleType;
  capacity: number;
  status: VehicleStatus;
}

export interface Driver {
  id: string;
  name: string;
  license: string;
  phone: string;
  status: DriverStatus;
}

export interface MaintenanceRecord {
  id: string;
  plate: string;
  model: string;
  type: string;
  date: string;
  status: MaintenanceStatus;
}

export interface SearchParams {
  origin: string;
  destination: string;
  date: string;
  passengers: number;
}

export interface SeatFloor {
  id: "upper" | "lower";
  label: string;
  shortLabel: string;
  seatNumbers: string[];
}
