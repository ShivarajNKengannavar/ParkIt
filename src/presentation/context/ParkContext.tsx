import React, { createContext, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { ParkState } from '../../core/models/ParkState';
import { ParkAction, useParkReducer } from '../../core/hooks/useParkReducer';
import { GeoService } from '../../data/services/GeoService';
import { isDemo } from '../../data/services/DemoWalk';
import { findPlace } from '../../data/services/PlaceService';
import { NotificationService } from '../../core/utils/notifications';

/** You get one alert inside this many metres, and another only after walking well away again. */
export const NEAR = 50;
const FAR_AGAIN = 90;

interface ParkContextValue {
  state: ParkState;
  dispatch: React.Dispatch<ParkAction>;
  requestLocation: () => Promise<void>;
  handlePark: () => Promise<void>;
  handleClear: () => void;
}

export const ParkContext = createContext<ParkContextValue | null>(null);

export function ParkProvider({ children }: { children: ReactNode }) {
  const { state, dispatch } = useParkReducer();
  const { session, locationPermission, userCurrentCoords, distanceToCarMetres, geofenceActive, isOnline } = state;
  const [visible, setVisible] = useState(!document.hidden);
  const alerted = useRef(false);
  const parking = useRef(false);

  useEffect(() => {
    const check = async (): Promise<ParkState['locationPermission']> => {
      if (isDemo) return 'granted';
      try {
        const native = Capacitor.getPlatform() !== 'web';
        if (!native && !navigator.permissions) return 'prompt';
        const now = native
          ? (await Geolocation.checkPermissions()).location
          : (await navigator.permissions.query({ name: 'geolocation' })).state;
        return now === 'granted' || now === 'denied' ? now : 'prompt';
      } catch { return 'prompt'; }
    };
    check().then((payload) => dispatch({ type: 'SET_LOCATION_PERMISSION', payload }));
  }, [dispatch]);

  useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);

  // Follow your position while the app is on screen
  useEffect(() => {
    if (locationPermission !== 'granted' || !visible) return;
    return GeoService.watch((payload) => dispatch({ type: 'SET_USER_COORDS', payload }));
  }, [locationPermission, visible, dispatch]);

  const requestLocation = useCallback(async () => {
    dispatch({ type: 'SET_LOCATING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    const result = await GeoService.requestPosition();
    dispatch({ type: 'SET_LOCATING', payload: false });
    if (result.ok) {
      dispatch({ type: 'SET_LOCATION_PERMISSION', payload: 'granted' });
      dispatch({ type: 'SET_USER_COORDS', payload: result.coords });
    } else {
      // No signal is not a refusal: let you into the app anyway
      dispatch({ type: 'SET_LOCATION_PERMISSION', payload: result.denied ? 'denied' : 'granted' });
      dispatch({ type: 'SET_ERROR', payload: result.error });
    }
  }, [dispatch]);

  const handlePark = useCallback(async () => {
    if (parking.current) return;
    parking.current = true;
    dispatch({ type: 'SET_SAVING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    const age = Date.now() - (userCurrentCoords?.timestamp ?? 0);
    let coords = userCurrentCoords && age < 10000 && (userCurrentCoords.accuracy ?? 99) < 25 ? userCurrentCoords : null;
    if (!coords) {
      const result = await GeoService.requestPosition();
      // The last reading is still good for a minute, for example just after driving underground
      coords = result.ok ? result.coords : age < 60000 ? userCurrentCoords : null;
    }
    dispatch({ type: 'PARK', payload: coords });
    parking.current = false;
  }, [dispatch, userCurrentCoords]);

  const handleClear = useCallback(() => dispatch({ type: 'CLEAR' }), [dispatch]);

  const parked = session.status === 'Parked';
  const { coordinates, place, expiryTime } = session;

  // Look the street up once, when there is internet
  useEffect(() => {
    if (!parked || !coordinates || place || !isOnline) return;
    let gone = false;
    findPlace(coordinates).then((payload) => { if (!gone && payload) dispatch({ type: 'SET_PLACE', payload }); });
    return () => { gone = true; };
  }, [parked, coordinates, place, isOnline, dispatch]);

  useEffect(() => {
    NotificationService.setMeter(parked ? expiryTime : null);
  }, [parked, expiryTime]);

  useEffect(() => {
    if (!geofenceActive || distanceToCarMetres === null || distanceToCarMetres > FAR_AGAIN) alerted.current = false;
    else if (distanceToCarMetres <= NEAR && !alerted.current) {
      alerted.current = true;
      NotificationService.nearCar(distanceToCarMetres);
    }
  }, [geofenceActive, distanceToCarMetres]);

  return (
    <ParkContext.Provider value={{ state, dispatch, requestLocation, handlePark, handleClear }}>
      {children}
    </ParkContext.Provider>
  );
}
