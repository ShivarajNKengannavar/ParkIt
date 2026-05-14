import { Coordinates } from '../../core/models/ParkState';

export type GeoResult =
  | { ok: true; coords: Coordinates }
  | { ok: false; error: string };

export const GeoService = {
  isSupported(): boolean {
    return 'geolocation' in navigator;
  },

  async requestPosition(): Promise<GeoResult> {
    if (!this.isSupported()) {
      return { ok: false, error: 'Geolocation not supported on this device.' };
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            ok: true,
            coords: {
              lat: pos.coords.latitude,
              lon: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
              altitude: pos.coords.altitude,
              heading: pos.coords.heading,
              timestamp: pos.timestamp,
            },
          });
        },
        (err) => {
          const msg =
            err.code === err.PERMISSION_DENIED
              ? 'Location permission denied. Enable it in your browser settings.'
              : err.code === err.TIMEOUT
              ? 'Location request timed out. Please try again.'
              : 'Unable to retrieve location.';
          resolve({ ok: false, error: msg });
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    });
  },
};
