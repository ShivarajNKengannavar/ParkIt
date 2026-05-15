import { Geolocation } from '@capacitor/geolocation';
import { Coordinates } from '../../core/models/ParkState';

export type GeoResult =
  | { ok: true; coords: Coordinates }
  | { ok: false; error: string };

export const GeoService = {
  async requestPosition(): Promise<GeoResult> {
    try {
      // First check permissions
      const permissions = await Geolocation.checkPermissions();
      if (permissions.location !== 'granted') {
        const request = await Geolocation.requestPermissions();
        if (request.location !== 'granted') {
          return { ok: false, error: 'Location permission denied. Please enable it in App Settings.' };
        }
      }

      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      return {
        ok: true,
        coords: {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          altitude: pos.coords.altitude,
          heading: pos.coords.heading,
          timestamp: pos.timestamp,
        },
      };
    } catch (err: any) {
      console.error('Geolocation error:', err);
      return { 
        ok: false, 
        error: err.message || 'Unable to retrieve location.' 
      };
    }
  },
};
