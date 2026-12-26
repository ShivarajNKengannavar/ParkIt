// OSRM, run for walkers by the German OpenStreetMap group. (The main OSRM demo only knows car routes.)
// Free, no key needed
// Docs: https://project-osrm.org/docs/v5.5.1/api/

export interface RoutePoint {
  lat: number;
  lon: number;
}

export interface RouteResult {
  ok: true;
  coordinates: [number, number][]; // [lat, lon] pairs for Leaflet Polyline
  distanceMetres: number;
  durationSeconds: number;
  steps: RouteStep[];
}

export interface RouteStep {
  instruction: string;
  distanceMetres: number;
  maneuver: string;
}

export type RoutingResult = RouteResult | { ok: false; error: string };

const OSRM_BASE = 'https://routing.openstreetmap.de/routed-foot/route/v1';

export const RoutingService = {
  async getWalkingRoute(from: RoutePoint, to: RoutePoint): Promise<RoutingResult> {
    try {
      const url =
        `${OSRM_BASE}/foot/` +
        `${from.lon},${from.lat};${to.lon},${to.lat}` +
        `?overview=full&geometries=geojson&steps=true&annotations=false`;

      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);

      const data = await res.json();
      if (data.code !== 'Ok' || !data.routes?.length) {
        return { ok: false, error: 'No route found between these points.' };
      }

      const route = data.routes[0];
      const coords: [number, number][] = route.geometry.coordinates.map(
        ([lon, lat]: [number, number]) => [lat, lon]   // GeoJSON is [lon,lat], Leaflet wants [lat,lon]
      );

      const steps: RouteStep[] = (route.legs?.[0]?.steps ?? []).map((s: any) => ({
        instruction: s.maneuver?.instruction ?? formatManeuver(s.maneuver),
        distanceMetres: Math.round(s.distance),
        maneuver: s.maneuver?.type ?? 'straight',
      }));

      return {
        ok: true,
        coordinates: coords,
        distanceMetres: Math.round(route.distance),
        durationSeconds: Math.round(route.duration),
        steps,
      };
    } catch (e: any) {
      if (e?.name === 'TimeoutError') return { ok: false, error: 'Route request timed out. Are you online?' };
      return { ok: false, error: 'Unable to fetch route. Check your connection.' };
    }
  },
};

function formatManeuver(m: any): string {
  if (!m) return 'Continue';
  const type: string = m.type ?? '';
  const modifier: string = m.modifier ?? '';
  if (type === 'depart') return 'Start walking';
  if (type === 'arrive') return 'You have arrived';
  if (modifier === 'left') return 'Turn left';
  if (modifier === 'right') return 'Turn right';
  if (modifier === 'slight left') return 'Bear left';
  if (modifier === 'slight right') return 'Bear right';
  if (modifier === 'sharp left') return 'Sharp left';
  if (modifier === 'sharp right') return 'Sharp right';
  if (modifier === 'uturn') return 'Make a U-turn';
  return 'Continue straight';
}
