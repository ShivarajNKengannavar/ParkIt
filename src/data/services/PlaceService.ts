import { Coordinates } from '../../core/models/ParkState';

/** The street name for a spot, from OpenStreetMap. Null when offline or unknown. */
export async function findPlace({ lat, lon }: Coordinates): Promise<string | null> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`);
    if (!res.ok) return null;
    const a = (await res.json()).address;
    if (!a) return null;
    return a.road || a.pedestrian || a.neighbourhood || a.suburb || a.city || a.town || null;
  } catch { return null; }
}
