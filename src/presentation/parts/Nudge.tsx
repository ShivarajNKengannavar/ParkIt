import React, { useEffect, useRef, useState } from 'react';
import { useParkContext } from '../../core/hooks/useParkContext';
import { haversineDistance } from '../../core/utils/geoMath';
import { Coordinates } from '../../core/models/ParkState';

const MOVED = 40;
const STILL_FOR = 30000;
const LOW = 0.2;

/** A gentle reminder to park: when you drove and then stopped, or when the battery is nearly empty. */
export const Nudge: React.FC = () => {
  const { state: { userCurrentCoords: here } } = useParkContext();
  const [stopped, setStopped] = useState(false);
  const [battery, setBattery] = useState<number | null>(null);
  const anchor = useRef<Coordinates | null>(null);
  const timer = useRef(0);

  useEffect(() => {
    if (!here || (here.accuracy ?? 99) > MOVED) return;
    if (!anchor.current) { anchor.current = here; return; }
    if (haversineDistance(here.lat, here.lon, anchor.current.lat, anchor.current.lon) < MOVED) return;
    anchor.current = here;
    setStopped(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStopped(true), STILL_FOR);
  }, [here]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const ask = (navigator as any).getBattery;
    if (!ask) return;
    let source: any = null;
    const read = () => setBattery(source.charging ? null : source.level);
    ask.call(navigator).then((b: any) => {
      source = b;
      read();
      b.addEventListener('levelchange', read);
      b.addEventListener('chargingchange', read);
    }).catch(() => {});
    return () => {
      source?.removeEventListener('levelchange', read);
      source?.removeEventListener('chargingchange', read);
    };
  }, []);

  if (stopped) return <p className="notice">You've stopped. Did you just park?</p>;
  if (battery !== null && battery < LOW) {
    return <p className="notice">Battery is at {Math.round(battery * 100)}%. Save your spot while you can.</p>;
  }
  return null;
};
