export function formatElapsed(from: number, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - from) / 60000));
  const h = Math.floor(minutes / 60), d = Math.floor(h / 24);
  if (d > 0) return `${d} d ${h % 24} h`;
  if (h > 0) return `${h} h ${minutes % 60} min`;
  return minutes < 1 ? 'Just now' : `${minutes} min`;
}

export function formatLeft(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  return `${h ? `${h}:` : ''}${h ? pad(Math.floor((s % 3600) / 60)) : Math.floor(s / 60)}:${pad(s % 60)}`;
}

export function formatClock(at: number): string {
  return new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatDistance(m: number): string {
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
}

/** Walking time at an easy 80 metres a minute. */
export function formatWalk(m: number): string {
  return `${Math.max(1, Math.round(m / 80))} min walk`;
}
