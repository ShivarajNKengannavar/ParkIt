export function formatCoords(lat: number, lon: number): string {
  const fmt = (v: number, d: string) =>
    `${Math.abs(v).toFixed(5)}\u00b0${d}`;
  return `${fmt(lat, lat >= 0 ? 'N' : 'S')}  ${fmt(lon, lon >= 0 ? 'E' : 'W')}`;
}

export function formatElapsed(parkedAt: number | null): string {
  if (!parkedAt) return '--';
  const diffMs = Date.now() - parkedAt;
  const h = Math.floor(diffMs / 3_600_000);
  const m = Math.floor((diffMs % 3_600_000) / 60_000);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function formatTime(ts: number | null): string {
  if (!ts) return '--';
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDistance(m: number | null): string {
  if (m === null) return '--';
  if (m >= 1000) return `${(m / 1000).toFixed(1)} km`;
  return `${m} m`;
}
