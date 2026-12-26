import { useCallback, useEffect, useState } from 'react';

type Event = DeviceOrientationEvent & { webkitCompassHeading?: number };
type Asks = { requestPermission?: () => Promise<string> };

/** Which way the phone points, in degrees from north. Null when the phone cannot tell. */
export function useHeading() {
  const needsTap = typeof window.DeviceOrientationEvent !== 'undefined'
    && typeof (window.DeviceOrientationEvent as unknown as Asks).requestPermission === 'function';
  const [heading, setHeading] = useState<number | null>(null);
  const [on, setOn] = useState(!needsTap);

  useEffect(() => {
    if (!on) return;
    const read = (raw: globalThis.Event) => {
      const e = raw as Event;
      // iPhones give a compass heading. Elsewhere alpha counts the other way round, so turn it back.
      const value = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null);
      if (value !== null) setHeading((value + (window.screen.orientation?.angle ?? 0)) % 360);
    };
    const name = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(name, read);
    return () => window.removeEventListener(name, read);
  }, [on]);

  const turnOn = useCallback(async () => {
    try {
      const answer = await (window.DeviceOrientationEvent as unknown as Asks).requestPermission?.();
      if (answer === 'granted') setOn(true);
    } catch {}
  }, []);

  return { heading, turnOn: on ? null : turnOn };
}
