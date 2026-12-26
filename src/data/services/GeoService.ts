import { Geolocation, Position } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { Coordinates } from '../../core/models/ParkState';
import { DemoWalk, isDemo } from './DemoWalk';

export type GeoResult =
  | { ok: true; coords: Coordinates }
  | { ok: false; denied: boolean; error: string };

const toCoordinates = (pos: Position | GeolocationPosition): Coordinates => ({
  lat: pos.coords.latitude,
  lon: pos.coords.longitude,
  accuracy: pos.coords.accuracy,
  altitude: pos.coords.altitude,
  heading: pos.coords.heading,
  timestamp: pos.timestamp,
});

export const GeoService = {
  /** One reading. It never invents a position: a wrong spot is worse than none. */
  async requestPosition(): Promise<GeoResult> {
    if (isDemo) return { ok: true, coords: DemoWalk.now().coords };
    try {
      if (Capacitor.getPlatform() !== 'web') {
        const now = await Geolocation.checkPermissions();
        if (now.location !== 'granted') {
          const asked = await Geolocation.requestPermissions();
          if (asked.location !== 'granted') {
            return { ok: false, denied: true, error: 'Location is switched off for ParkIt. You can allow it in your phone settings.' };
          }
        }
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 });
      return { ok: true, coords: toCoordinates(pos) };
    } catch (err: any) {
      const denied = err?.code === 1 || /denied|permission/i.test(err?.message ?? '');
      return {
        ok: false,
        denied,
        error: denied
          ? 'Location is switched off for ParkIt. You can allow it in your settings.'
          : 'No GPS signal here.',
      };
    }
  },

  /** Follow your position. Returns the function that stops it. */
  watch(onMove: (coords: Coordinates) => void): () => void {
    if (isDemo) return DemoWalk.follow((at) => onMove(at.coords));
    let stopped = false;
    let id: string | null = null;
    Geolocation.watchPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 2000 }, (pos) => {
      if (pos && !stopped) onMove(toCoordinates(pos));
    }).then((made) => {
      id = made;
      if (stopped) Geolocation.clearWatch({ id: made });
    }).catch(() => {});
    return () => {
      stopped = true;
      if (id !== null) Geolocation.clearWatch({ id });
    };
  },
};
