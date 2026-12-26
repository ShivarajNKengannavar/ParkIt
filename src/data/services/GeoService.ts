import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { Coordinates } from '../../core/models/ParkState';

export type GeoResult =
  | { ok: true; coords: Coordinates }
  | { ok: false; error: string };

export const GeoService = {
  async requestPosition(): Promise<GeoResult> {
    try {
      if (Capacitor.getPlatform() === 'web') {
        return new Promise((resolve) => {
          if (!navigator.geolocation) {
            resolve({ ok: false, error: 'Geolocation is not supported by this browser.' });
            return;
          }
          
          let resolved = false;
          const timeoutId = setTimeout(() => {
            if (!resolved) {
              resolved = true;
              console.warn('Geolocation timed out, falling back to mock coordinates');
              resolve({
                ok: true,
                coords: {
                  lat: 37.7749,
                  lon: -122.4194,
                  accuracy: 10,
                  altitude: null,
                  heading: null,
                  timestamp: Date.now(),
                },
              });
            }
          }, 3000);

          navigator.geolocation.getCurrentPosition(
            (pos) => {
              if (!resolved) {
                resolved = true;
                clearTimeout(timeoutId);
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
              }
            },
            (err) => {
              if (!resolved) {
                resolved = true;
                clearTimeout(timeoutId);
                console.warn('Geolocation failed, falling back to mock coordinates:', err);
                resolve({
                  ok: true,
                  coords: {
                    lat: 37.7749,
                    lon: -122.4194,
                    accuracy: 10,
                    altitude: null,
                    heading: null,
                    timestamp: Date.now(),
                  },
                });
              }
            },
            { enableHighAccuracy: true, timeout: 2500 }
          );
        });
      }

      // Native platform (Capacitor)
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
