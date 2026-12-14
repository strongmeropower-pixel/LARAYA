import AsyncStorage from "@react-native-async-storage/async-storage";

export interface GpsPoint {
  bookingId: number;
  driverId: number;
  vehicleId: number;
  lat: number;
  lng: number;
  speedKmh?: number;
  headingDeg?: number;
  recordedAt: string; // ISO-8601 UTC timestamp
}

const GPS_BUFFER_KEY = "laraya.driver.gps_buffer.v1";

/**
 * Loads all pending offline GPS points sorted chronologically.
 */
export async function getBufferedGpsPoints(): Promise<GpsPoint[]> {
  try {
    const raw = await AsyncStorage.getItem(GPS_BUFFER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GpsPoint[];
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
  } catch {
    return [];
  }
}

/**
 * Appends a GPS breadcrumb to the local offline buffer.
 */
export async function enqueueGpsPoint(point: GpsPoint): Promise<number> {
  const existing = await getBufferedGpsPoints();
  const next = [...existing, point].sort((a, b) =>
    a.recordedAt.localeCompare(b.recordedAt),
  );
  await AsyncStorage.setItem(GPS_BUFFER_KEY, JSON.stringify(next));
  return next.length;
}

/**
 * Flushes buffered GPS points in chronological order using the provided uploader.
 * Only clears points that were successfully synced to the server.
 */
export async function flushGpsBuffer(
  uploadBatch: (points: GpsPoint[]) => Promise<void>,
): Promise<{ synced: number; remaining: number }> {
  const pending = await getBufferedGpsPoints();
  if (pending.length === 0) {
    return { synced: 0, remaining: 0 };
  }

  try {
    await uploadBatch(pending);
    await AsyncStorage.removeItem(GPS_BUFFER_KEY);
    return { synced: pending.length, remaining: 0 };
  } catch {
    return { synced: 0, remaining: pending.length };
  }
}
