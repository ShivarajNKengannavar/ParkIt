import React, { createContext, ReactNode, useEffect, useRef } from 'react';
import { ParkState } from '../../core/models/ParkState';
import { ParkAction, useParkReducer } from '../../core/hooks/useParkReducer';
import { GeoService } from '../../data/services/GeoService';
import { NotificationService } from '../../core/utils/notifications';
import { haversineDistance } from '../../core/utils/geoMath';

interface ParkContextValue {
  state: ParkState;
  dispatch: React.Dispatch<ParkAction>;
  requestLocation: () => Promise<void>;
  handlePark: () => void;
  handleClear: () => void;
}

export const ParkContext = createContext<ParkContextValue | null>(null);

export function ParkProvider({ children }: { children: ReactNode }) {
  const { state, dispatch } = useParkReducer();
  const watchIdRef = useRef<number | null>(null);
  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Geolocation helpers ──────────────────────
  const requestLocation = async () => {
    dispatch({ type: 'SET_LOCATING', payload: true });
    dispatch({ type: 'SET_LOCATION_PERMISSION', payload: 'requesting' });
    dispatch({ type: 'SET_ERROR', payload: null });
    const result = await GeoService.requestPosition();
    dispatch({ type: 'SET_LOCATING', payload: false });
    if (result.ok) {
      dispatch({ type: 'SET_LOCATION_PERMISSION', payload: 'granted' });
      dispatch({ type: 'SET_COORDINATES', payload: result.coords });
    } else {
      dispatch({ type: 'SET_LOCATION_PERMISSION', payload: 'denied' });
      dispatch({ type: 'SET_ERROR', payload: result.error });
    }
  };

  const handlePark = async () => {
    dispatch({ type: 'SET_SAVING', payload: true });
    if (!state.session.coordinates) await requestLocation();
    dispatch({ type: 'PARK' });
    NotificationService.requestPermission();
  };

  const handleClear = () => dispatch({ type: 'CLEAR' });

  // ── Geofence watcher ─────────────────────────
  useEffect(() => {
    if (!state.geofenceActive || !state.session.coordinates) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const userCoords = { 
          lat: pos.coords.latitude, 
          lon: pos.coords.longitude,
          altitude: pos.coords.altitude,
          heading: pos.coords.heading,
          accuracy: pos.coords.accuracy
        };
        dispatch({ type: 'SET_USER_COORDS', payload: userCoords });
        const car = state.session.coordinates!;
        const dist = haversineDistance(userCoords.lat, userCoords.lon, car.lat, car.lon);
        dispatch({ type: 'SET_DISTANCE', payload: Math.round(dist) });
        if (dist < 50) {
          NotificationService.fire('🅿️ Almost there!', `Your car is ${Math.round(dist)}m away.`);
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.geofenceActive, state.session.coordinates]);

  // ── Parking timer alert ──────────────────────
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const { parkedAt, timerAlertMinutes, timerAlertFired, status } = state.session;
    if (status !== 'Parked' || !parkedAt || !timerAlertMinutes || timerAlertFired) return;

    timerRef.current = setInterval(() => {
      const elapsedMin = (Date.now() - parkedAt) / 60_000;
      if (elapsedMin >= timerAlertMinutes) {
        NotificationService.fire(
          '⏰ Parking Timer',
          `You've been parked for ${timerAlertMinutes} minutes!`
        );
        dispatch({ type: 'SET_TIMER_ALERT_FIRED' });
        if (timerRef.current) clearInterval(timerRef.current);
      }
    }, 30_000);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.session.parkedAt, state.session.timerAlertMinutes, state.session.timerAlertFired]);

  return (
    <ParkContext.Provider value={{ state, dispatch, requestLocation, handlePark, handleClear }}>
      {children}
    </ParkContext.Provider>
  );
}
