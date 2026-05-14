import { ParkSession, HistoryEntry, VehicleProfile } from '../../core/models/ParkState';

const KEYS = {
  SESSION:  'parkit_session_v2',
  HISTORY:  'parkit_history_v2',
  VEHICLES: 'parkit_vehicles_v2',
  ACTIVE_VEHICLE: 'parkit_active_vehicle_v2',
};

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch { return null; }
}

function write(key: string, val: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

export const StorageService = {
  saveSession(s: ParkSession)       { write(KEYS.SESSION, s); },
  loadSession(): ParkSession | null { return read<ParkSession>(KEYS.SESSION); },
  clearSession()                    { localStorage.removeItem(KEYS.SESSION); },

  saveHistory(h: HistoryEntry[])       { write(KEYS.HISTORY, h); },
  loadHistory(): HistoryEntry[]        { return read<HistoryEntry[]>(KEYS.HISTORY) ?? []; },

  saveVehicles(v: VehicleProfile[])    { write(KEYS.VEHICLES, v); },
  loadVehicles(): VehicleProfile[]     { return read<VehicleProfile[]>(KEYS.VEHICLES) ?? []; },

  saveActiveVehicle(id: string)        { write(KEYS.ACTIVE_VEHICLE, id); },
  loadActiveVehicle(): string | null   { return read<string>(KEYS.ACTIVE_VEHICLE); },
};
