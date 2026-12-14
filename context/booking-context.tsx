import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import {
  createSeedReservations,
  createSeedAssignedTrips,
  DEMO_PASSENGER,
  SEED_VEHICLES,
} from "@/data/seed";
import { addDays, todayISO } from "@/lib/booking/format";
import { generateReservationCode } from "@/lib/booking/code";
import { calculateFare } from "@/lib/booking/pricing";
import type {
  AssignedTrip,
  DispatchRequest,
  Passenger,
  PaymentMethod,
  Reservation,
  SearchParams,
  Trip,
  TripExecutionStatus,
  TripExpense,
  Vehicle,
} from "@/types/booking";

const STORAGE_KEY = "laraya.state.v2";

interface PersistedState {
  reservations: Reservation[];
  vehicles: Vehicle[];
  assignedTrips: AssignedTrip[];
}

export function createDefaultSearch(): SearchParams {
  return {
    origin: "Maracaibo",
    destination: "Maicao",
    date: addDays(todayISO(), 6),
    passengers: 1,
  };
}

interface BookingContextValue {
  ready: boolean;
  search: SearchParams;
  trip: Trip | null;
  seats: string[];
  passenger: Passenger;
  paymentMethod: PaymentMethod;
  reservations: Reservation[];
  vehicles: Vehicle[];
  assignedTrips: AssignedTrip[];
  dispatchRequests: DispatchRequest[];
  lastReservation: Reservation | null;
  setSearch: (search: SearchParams) => void;
  setTrip: (trip: Trip | null) => void;
  setSeats: (seats: string[]) => void;
  toggleSeat: (seat: string) => void;
  setPassenger: (passenger: Passenger) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  confirmBooking: () => Reservation | null;
  resetBooking: () => void;
  getReservation: (id: string) => Reservation | undefined;
  getReservedSeatsFor: (trip: Trip) => string[];
  cancelReservation: (id: string) => void;
  addVehicle: (vehicle: Omit<Vehicle, "id">) => void;
  updateVehicle: (vehicle: Vehicle) => void;
  updateTripStatus: (tripId: string, status: TripExecutionStatus) => void;
  addTripExpense: (tripId: string, expense: Omit<TripExpense, "id" | "time">) => void;
  dispatchToDriver: (requestId: string, driverName?: string) => void;
  rejectDispatchRequest: (requestId: string) => void;
  acceptDriverTrip: (tripId: string) => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [search, setSearchState] = useState<SearchParams>(createDefaultSearch);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [seats, setSeats] = useState<string[]>([]);
  const [passenger, setPassenger] = useState<Passenger>(DEMO_PASSENGER);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>(SEED_VEHICLES);
  const [dispatchRequests, setDispatchRequests] = useState<DispatchRequest[]>(() => [
    {
      id: "dsp-seed-1",
      reservationCode: "LR-9021",
      clientName: "Juan Pérez García",
      trip: {
        id: "trip-live-1",
        origin: "Maracaibo",
        destination: "Caracas",
        date: addDays(todayISO(), 1),
        departure: "06:30",
        arrival: "15:30",
        durationMin: 540,
        service: "Premium",
        price: 180,
        seatsAvailable: 14,
      },
      vehicle: SEED_VEHICLES[3] ?? SEED_VEHICLES[0],
      passengersCount: 4,
      totalUsd: 180,
      status: "Pendiente de despacho",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [assignedTrips, setAssignedTrips] = useState<AssignedTrip[]>([]);
  const [lastReservation, setLastReservation] = useState<Reservation | null>(null);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setReservations(Array.isArray(parsed.reservations) ? parsed.reservations : createSeedReservations());
          setVehicles(Array.isArray(parsed.vehicles) && parsed.vehicles.length > 0 ? parsed.vehicles : SEED_VEHICLES);
          setAssignedTrips(Array.isArray(parsed.assignedTrips) ? parsed.assignedTrips : createSeedAssignedTrips());
        } else {
          setReservations(createSeedReservations());
          setVehicles(SEED_VEHICLES);
          setAssignedTrips(createSeedAssignedTrips());
        }
      })
      .catch(() => {
        if (!mounted) return;
        setReservations(createSeedReservations());
        setVehicles(SEED_VEHICLES);
        setAssignedTrips(createSeedAssignedTrips());
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const state: PersistedState = { reservations, vehicles, assignedTrips };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {
      // Persistence is best-effort; the in-memory session keeps working.
    });
  }, [ready, reservations, vehicles, assignedTrips]);

  const setSearch = useCallback((next: SearchParams) => {
    setSearchState({ ...next, passengers: Math.max(1, Math.min(4, next.passengers)) });
    setTrip(null);
    setSeats([]);
  }, []);

  const toggleSeat = useCallback(
    (seat: string) => {
      setSeats((current) => {
        if (current.includes(seat)) return current.filter((item) => item !== seat);
        const limit = Math.max(1, search.passengers);
        if (current.length >= limit) {
          return [...current.slice(1), seat];
        }
        return [...current, seat].sort((a, b) => Number(a) - Number(b));
      });
    },
    [search.passengers],
  );

  const getReservedSeatsFor = useCallback(
    (currentTrip: Trip) => {
      return reservations
        .filter(
          (reservation) =>
            reservation.status !== "Cancelada" &&
            reservation.trip.date === currentTrip.date &&
            reservation.trip.departure === currentTrip.departure &&
            reservation.trip.origin === currentTrip.origin &&
            reservation.trip.destination === currentTrip.destination,
        )
        .flatMap((reservation) => reservation.seats);
    },
    [reservations],
  );

  const confirmBooking = useCallback((): Reservation | null => {
    if (!trip || seats.length === 0) return null;
    const fare = calculateFare(trip.price, seats.length);
    const reservation: Reservation = {
      id: `res-${Date.now()}`,
      code: generateReservationCode(
        reservations.map((item) => item.code),
        trip.date,
      ),
      trip,
      seats,
      passenger,
      paymentMethod,
      subtotal: fare.subtotal,
      taxes: fare.taxes,
      total: fare.total,
      createdAt: new Date().toISOString(),
      status: trip.date >= todayISO() ? "Confirmada" : "Completada",
    };
    setLastReservation(reservation);
    setReservations((current) => [reservation, ...current]);
    const matchedVehicle =
      vehicles.find((v) => v.status === "Disponible" && v.capacity >= seats.length) ??
      vehicles[0];
    if (matchedVehicle) {
      const incoming: DispatchRequest = {
        id: `dsp-${Date.now()}`,
        reservationCode: reservation.code,
        clientName: passenger.fullName,
        trip,
        vehicle: matchedVehicle,
        passengersCount: seats.length,
        totalUsd: fare.total,
        status: "Pendiente de despacho",
        createdAt: new Date().toISOString(),
      };
      setDispatchRequests((current) => [incoming, ...current]);
    }
    return reservation;
  }, [passenger, paymentMethod, reservations, seats, trip, vehicles]);

  const resetBooking = useCallback(() => {
    setTrip(null);
    setSeats([]);
    setPaymentMethod("card");
  }, []);

  const getReservation = useCallback(
    (id: string) => reservations.find((reservation) => reservation.id === id),
    [reservations],
  );

  const cancelReservation = useCallback((id: string) => {
    setReservations((current) =>
      current.map((reservation) =>
        reservation.id === id ? { ...reservation, status: "Cancelada" } : reservation,
      ),
    );
  }, []);

  const addVehicle = useCallback((vehicle: Omit<Vehicle, "id">) => {
    setVehicles((current) => [...current, { ...vehicle, id: `veh-${Date.now()}` }]);
  }, []);

  const updateVehicle = useCallback((vehicle: Vehicle) => {
    setVehicles((current) =>
      current.map((item) => (item.id === vehicle.id ? vehicle : item)),
    );
  }, []);

  const updateTripStatus = useCallback((tripId: string, status: TripExecutionStatus) => {
    setAssignedTrips((current) =>
      current.map((item) => {
        if (item.id !== tripId) return item;
        const updates: Partial<AssignedTrip> = { status };
        if (status === "Checklist") updates.checkCompletedAt = new Date().toISOString();
        if (status === "En progreso") updates.startedAt = new Date().toISOString();
        if (status === "Finalizado") updates.completedAt = new Date().toISOString();
        return { ...item, ...updates };
      }),
    );
  }, []);

  const addTripExpense = useCallback(
    (tripId: string, expense: Omit<TripExpense, "id" | "time">) => {
      setAssignedTrips((current) =>
        current.map((item) => {
          if (item.id !== tripId) return item;
          const newExpense: TripExpense = {
            ...expense,
            id: `exp-${Date.now()}`,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          };
          return { ...item, expenses: [...(item.expenses || []), newExpense] };
        }),
      );
    },
    [],
  );

  const dispatchToDriver = useCallback(
    (requestId: string, driverName = "Luis Rodríguez") => {
      const target = dispatchRequests.find((r) => r.id === requestId);
      if (!target) return;

      setDispatchRequests((current) =>
        current.map((item) =>
          item.id === requestId
            ? { ...item, status: "Enviado al conductor", assignedDriverName: driverName }
            : item,
        ),
      );

      const newAssigned: AssignedTrip = {
        id: `asg-${Date.now()}`,
        trip: target.trip,
        vehicle: target.vehicle,
        driverId: "drv-1",
        status: "Pendiente de aceptar",
        passengersCount: target.passengersCount,
        expenses: [],
      };
      setAssignedTrips((current) => [newAssigned, ...current]);
    },
    [dispatchRequests],
  );

  const rejectDispatchRequest = useCallback((requestId: string) => {
    setDispatchRequests((current) =>
      current.map((item) =>
        item.id === requestId ? { ...item, status: "Rechazado" } : item,
      ),
    );
  }, []);

  const acceptDriverTrip = useCallback((tripId: string) => {
    setAssignedTrips((current) =>
      current.map((item) =>
        item.id === tripId ? { ...item, status: "Asignado" } : item,
      ),
    );
  }, []);

  const value = useMemo<BookingContextValue>(
    () => ({
      ready,
      search,
      trip,
      seats,
      passenger,
      paymentMethod,
      reservations,
      vehicles,
      assignedTrips,
      dispatchRequests,
      lastReservation,
      setSearch,
      setTrip,
      setSeats,
      toggleSeat,
      setPassenger,
      setPaymentMethod,
      confirmBooking,
      resetBooking,
      getReservation,
      getReservedSeatsFor,
      cancelReservation,
      addVehicle,
      updateVehicle,
      updateTripStatus,
      addTripExpense,
      dispatchToDriver,
      rejectDispatchRequest,
      acceptDriverTrip,
    }),
    [
      ready,
      search,
      trip,
      seats,
      passenger,
      paymentMethod,
      reservations,
      vehicles,
      assignedTrips,
      dispatchRequests,
      lastReservation,
      setSearch,
      toggleSeat,
      setPassenger,
      confirmBooking,
      resetBooking,
      getReservation,
      getReservedSeatsFor,
      cancelReservation,
      addVehicle,
      updateVehicle,
      updateTripStatus,
      addTripExpense,
      dispatchToDriver,
      rejectDispatchRequest,
      acceptDriverTrip,
    ],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBooking must be used inside BookingProvider");
  }
  return context;
}
