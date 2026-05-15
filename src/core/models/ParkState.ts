export type ParkStatus = 'Parked' | 'Searching';

export interface Coordinates {
  lat: number;
  lon: number;
  accuracy?: number;
  altitude?: number | null;
  heading?: number | null;
  timestamp?: number;
}

export interface VehicleProfile {
  id: string;
  name: string;
  plate: string;
  color: string; // hex
  icon: string;  // emoji
}

export interface ParkSession {
  id: string;
  status: ParkStatus;
  coordinates: Coordinates | null;
  photoPath: string | null;
  floor: string;
  zone: string;
  note: string;
  parkedAt: number | null;
  updatedAt: number;
  vehicleId: string | null;
  timerAlertMinutes: number | null; // null = no alert
  timerAlertFired: boolean;
  expiryTime:  number | null;
  expiryFired: boolean;
}

export interface HistoryEntry {
  id: string;
  coordinates: Coordinates | null;
  photoPath: string | null;
  floor: string;
  zone: string;
  note: string;
  parkedAt: number;
  clearedAt: number;
  vehicleId: string | null;
}

export interface ParkState {
  session: ParkSession;
  history: HistoryEntry[];
  vehicles: VehicleProfile[];
  activeVehicleId: string | null;
  isOnline: boolean;
  locationPermission: 'unknown' | 'granted' | 'denied' | 'prompt' | 'requesting';
  isLocating: boolean;
  isSaving: boolean;
  error: string | null;
  geofenceActive: boolean;
  userCurrentCoords: Coordinates | null;
  distanceToCarMetres: number | null;
}

export const DEFAULT_VEHICLE: VehicleProfile = {
  id: 'default',
  name: 'My Car',
  plate: '',
  color: '#32FD00',
  icon: '🚗',
};

export const EMPTY_SESSION: ParkSession = {
  id: '',
  status: 'Searching',
  coordinates: null,
  photoPath: null,
  floor: '',
  zone: '',
  note: '',
  parkedAt: null,
  updatedAt: Date.now(),
  vehicleId: null,
  timerAlertMinutes: null,
  timerAlertFired: false,
  expiryTime: null,
  expiryFired: false,
};

export const INITIAL_STATE: ParkState = {
  session: EMPTY_SESSION,
  history: [],
  vehicles: [DEFAULT_VEHICLE],
  activeVehicleId: 'default',
  isOnline: navigator.onLine,
  locationPermission: 'unknown',
  isLocating: false,
  isSaving: false,
  error: null,
  geofenceActive: false,
  userCurrentCoords: null,
  distanceToCarMetres: null,
};
