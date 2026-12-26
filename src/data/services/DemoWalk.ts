import { Capacitor } from '@capacitor/core';
import { Coordinates } from '../../core/models/ParkState';

/** `?demo` in the address: a pretend GPS, so the web demo can show a walk without asking where you are. */
export const isDemo = Capacitor.getPlatform() === 'web' && new URLSearchParams(window.location.search).has('demo');

/** The walk, in metres east and north of the parking spot on Vittal Mallya Road, Bengaluru. */
const START = { lat: 12.9716, lon: 77.5946 };
const PATH = [[0, 0], [34, 12], [58, 74], [118, 96], [150, 148]];
const LEGS = PATH.slice(1).map(([x, y], i) => Math.hypot(x - PATH[i][0], y - PATH[i][1]));
const LENGTH = LEGS.reduce((sum, leg) => sum + leg, 0);

type Step = { coords: Coordinates; heading: number };
const listeners = new Set<(step: Step) => void>();
let walked = 0, forward = true, timer = 0;

function step(): Step {
  let left = walked * LENGTH, i = 0;
  while (i < LEGS.length - 1 && left > LEGS[i]) left -= LEGS[i++];
  const [ax, ay] = PATH[i], [bx, by] = PATH[i + 1], k = left / LEGS[i];
  const east = ax + (bx - ax) * k, north = ay + (by - ay) * k;
  const way = (Math.atan2(bx - ax, by - ay) * 180) / Math.PI + (forward ? 0 : 180);
  return {
    coords: {
      lat: START.lat + north / 111320,
      lon: START.lon + east / (111320 * Math.cos((START.lat * Math.PI) / 180)),
      accuracy: 6, altitude: null, heading: null, timestamp: Date.now(),
    },
    // Nobody holds a phone perfectly still
    heading: (way + Math.sin(walked * 40) * 7 + 360) % 360,
  };
}

export const DemoWalk = {
  now: step,
  follow(listener: (step: Step) => void): () => void {
    listeners.add(listener);
    listener(step());
    return () => { listeners.delete(listener); };
  },
  /** Walk to the other end of the path. */
  go(seconds: number, onArrive: () => void) {
    window.clearInterval(timer);
    const from = walked, to = walked > 0.5 ? 0 : 1, began = performance.now();
    forward = to === 1;
    timer = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - began) / 1000 / seconds);
      walked = from + (to - from) * k;
      const at = step();
      listeners.forEach((tell) => tell(at));
      if (k === 1) { window.clearInterval(timer); onArrive(); }
    }, 120);
  },
};
