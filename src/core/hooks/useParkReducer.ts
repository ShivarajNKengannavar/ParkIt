import { useReducer, useEffect } from 'react';
import {
  Coordinates, ParkState, ParkSession, HistoryEntry, VehicleProfile,
  INITIAL_STATE, EMPTY_SESSION, DEFAULT_VEHICLE,
} from '../models/ParkState';
import { StorageService } from '../../data/storage/LocalStorageService';
import { generateId } from '../utils/idGen';
import { haversineDistance } from '../utils/geoMath';

export type ParkAction =
  | { type: 'HYDRATE_ALL'; session: ParkSession | null; history: HistoryEntry[]; vehicles: VehicleProfile[]; activeVehicleId: string | null }
  | { type: 'SET_ONLINE'; payload: boolean }
  | { type: 'SET_LOCATING'; payload: boolean }
  | { type: 'SET_SAVING'; payload: boolean }
  | { type: 'SET_LOCATION_PERMISSION'; payload: ParkState['locationPermission'] }
  | { type: 'SET_PHOTO'; payload: string | null }
  | { type: 'SET_FLOOR'; payload: string }
  | { type: 'SET_ZONE'; payload: string }
  | { type: 'SET_NOTE'; payload: string }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_GEOFENCE'; payload: boolean }
  | { type: 'SET_USER_COORDS'; payload: ParkState['userCurrentCoords'] }
  | { type: 'SET_PLACE'; payload: string | null }
  | { type: 'PARK'; payload: ParkState['session']['coordinates'] }
  | { type: 'CLEAR' }
  | { type: 'DELETE_HISTORY_ENTRY'; payload: string }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'ADD_VEHICLE'; payload: VehicleProfile }
  | { type: 'UPDATE_VEHICLE'; payload: VehicleProfile }
  | { type: 'DELETE_VEHICLE'; payload: string }
  | { type: 'SET_ACTIVE_VEHICLE'; payload: string }
  | { type: 'SET_EXPIRY_TIME'; payload: number | null };

/** Metres from you to the car, or null while either is unknown. */
function distanceTo(you: Coordinates | null, session: ParkSession): number | null {
  if (!you || !session.coordinates || session.status !== 'Parked') return null;
  return Math.round(haversineDistance(you.lat, you.lon, session.coordinates.lat, session.coordinates.lon));
}

export function reducer(state: ParkState, action: ParkAction): ParkState {
  switch (action.type) {
    case 'HYDRATE_ALL':
      return {
        ...state,
        session: action.session ?? EMPTY_SESSION,
        history: action.history,
        vehicles: action.vehicles.length ? action.vehicles : [DEFAULT_VEHICLE],
        activeVehicleId: action.activeVehicleId ?? 'default',
      };

    case 'SET_ONLINE':      return { ...state, isOnline: action.payload };
    case 'SET_LOCATING':    return { ...state, isLocating: action.payload };
    case 'SET_SAVING':      return { ...state, isSaving: action.payload };
    case 'SET_ERROR':       return { ...state, error: action.payload };
    case 'SET_GEOFENCE':    return { ...state, geofenceActive: action.payload };

    // Where you are now. It must never touch session.coordinates, which is where the car is.
    case 'SET_USER_COORDS':
      return {
        ...state,
        userCurrentCoords: action.payload,
        distanceToCarMetres: distanceTo(action.payload, state.session),
      };

    case 'SET_LOCATION_PERMISSION':
      return { ...state, locationPermission: action.payload };

    case 'SET_PHOTO':
      return { ...state, session: { ...state.session, photoPath: action.payload, updatedAt: Date.now() } };

    case 'SET_FLOOR':  return { ...state, session: { ...state.session, floor: action.payload } };
    case 'SET_ZONE':   return { ...state, session: { ...state.session, zone: action.payload } };
    case 'SET_NOTE':   return { ...state, session: { ...state.session, note: action.payload } };

    case 'SET_PLACE':  return { ...state, session: { ...state.session, place: action.payload } };

    case 'SET_EXPIRY_TIME':
      return { ...state, session: { ...state.session, expiryTime: action.payload } };

    case 'PARK': {
      // Already parked: keep the first spot
      if (state.session.status === 'Parked') return { ...state, isSaving: false };
      const updated: ParkSession = {
        ...state.session,
        id: state.session.id || generateId(),
        status: 'Parked',
        coordinates: action.payload,
        place: null,
        parkedAt: Date.now(),
        updatedAt: Date.now(),
        vehicleId: state.activeVehicleId,
      };
      StorageService.saveSession(updated);
      return {
        ...state,
        session: updated,
        isSaving: false,
        distanceToCarMetres: distanceTo(state.userCurrentCoords, updated),
      };
    }

    case 'CLEAR': {
      // Archive to history
      const entry: HistoryEntry | null = state.session.parkedAt
        ? {
            id: state.session.id || generateId(),
            coordinates: state.session.coordinates,
            photoPath: state.session.photoPath,
            floor: state.session.floor,
            zone: state.session.zone,
            note: state.session.note,
            parkedAt: state.session.parkedAt,
            clearedAt: Date.now(),
            place: state.session.place ?? null,
            vehicleId: state.session.vehicleId,
          }
        : null;
      const newHistory = entry ? [entry, ...state.history].slice(0, 20) : state.history;
      StorageService.clearSession();
      StorageService.saveHistory(newHistory);
      return {
        ...state,
        session: { ...EMPTY_SESSION, updatedAt: Date.now() },
        history: newHistory,
        geofenceActive: false,
        distanceToCarMetres: null,
      };
    }

    case 'DELETE_HISTORY_ENTRY': {
      const h = state.history.filter((e) => e.id !== action.payload);
      StorageService.saveHistory(h);
      return { ...state, history: h };
    }

    case 'CLEAR_HISTORY': {
      StorageService.saveHistory([]);
      return { ...state, history: [] };
    }

    case 'ADD_VEHICLE': {
      const v = [...state.vehicles, action.payload];
      StorageService.saveVehicles(v);
      return { ...state, vehicles: v };
    }

    case 'UPDATE_VEHICLE': {
      const v = state.vehicles.map((veh) => veh.id === action.payload.id ? action.payload : veh);
      StorageService.saveVehicles(v);
      return { ...state, vehicles: v };
    }

    case 'DELETE_VEHICLE': {
      const v = state.vehicles.filter((veh) => veh.id !== action.payload);
      StorageService.saveVehicles(v);
      const newActive = state.activeVehicleId === action.payload
        ? (v[0]?.id ?? null)
        : state.activeVehicleId;
      StorageService.saveActiveVehicle(newActive ?? '');
      return { ...state, vehicles: v, activeVehicleId: newActive };
    }

    case 'SET_ACTIVE_VEHICLE': {
      StorageService.saveActiveVehicle(action.payload);
      return { ...state, activeVehicleId: action.payload };
    }

    default: return state;
  }
}

export function useParkReducer() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  // Hydrate all persisted data on mount
  useEffect(() => {
    const session  = StorageService.loadSession();
    const history  = StorageService.loadHistory();
    const vehicles = StorageService.loadVehicles();
    const activeVehicleId = StorageService.loadActiveVehicle();
    dispatch({ type: 'HYDRATE_ALL', session, history, vehicles, activeVehicleId });
  }, []);

  // Online/offline
  useEffect(() => {
    const on  = () => dispatch({ type: 'SET_ONLINE', payload: true });
    const off = () => dispatch({ type: 'SET_ONLINE', payload: false });
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  // Auto-persist session
  useEffect(() => {
    if (state.session.id) StorageService.saveSession(state.session);
  }, [state.session]);

  return { state, dispatch };
}
