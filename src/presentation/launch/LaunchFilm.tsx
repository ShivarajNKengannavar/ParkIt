import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createFilm, Film, FILM } from './film';
import { playFilmSound } from './sound';
import './LaunchFilm.css';

const SEEN = 'parkit_intro_seen';
const ALWAYS = 'parkit_intro_always';
export type IntroMode = 'full' | 'short' | 'off';

/** Whether you asked for the whole opening every time the app starts. */
export function introAlways(): boolean {
  try { return localStorage.getItem(ALWAYS) === '1'; } catch { return false; }
}
export function setIntroAlways(on: boolean) {
  try { if (on) localStorage.setItem(ALWAYS, '1'); else localStorage.removeItem(ALWAYS); } catch {}
}

/** The whole film the first time, or every time if you asked for that. Otherwise a short one. `?intro=full|short|off` overrides it. */
export function introMode(): IntroMode {
  const asked = new URLSearchParams(window.location.search).get('intro');
  if (asked === 'full' || asked === 'short' || asked === 'off') return asked;
  try { return localStorage.getItem(SEEN) && !introAlways() ? 'short' : 'full'; } catch { return 'short'; }
}
const markSeen = () => { try { localStorage.setItem(SEEN, '1'); } catch {} };

/** Seconds the app takes to open out of the hole in the P. */
const EXIT = 0.55;

export const LaunchFilm: React.FC<{ mode: IntroMode; onDone: () => void }> = ({ mode, onDone }) => {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const film = useRef<Film | null>(null);
  const frame = useRef(0);
  const quiet = useRef<() => void>(() => {});
  const done = useRef(onDone);
  done.current = onDone;
  const [leaving, setLeaving] = useState(false);
  const [sound, setSound] = useState(false);

  const leave = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setLeaving(true);
    markSeen();
    const el = box.current, at = film.current?.bay();
    if (!el || !at) { done.current(); return; }
    const far = Math.hypot(window.innerWidth, window.innerHeight);
    const began = performance.now();
    const step = (now: number) => {
      const x = Math.max(0, Math.min(1, (now - began) / 1000 / EXIT));
      const r = x * x * x * far;
      const mask = `radial-gradient(circle at ${at.x}px ${at.y}px, transparent ${r}px, #000 ${r + 1}px)`;
      el.style.webkitMaskImage = mask;
      el.style.maskImage = mask;
      if (x < 1) frame.current = requestAnimationFrame(step);
      else { quiet.current(); done.current(); }
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback((from: number, to: number) => {
    cancelAnimationFrame(frame.current);
    let clock = from, last = performance.now();
    const step = (now: number) => {
      if (film.current && !film.current.warm()) {
        last = now;
        frame.current = requestAnimationFrame(step);
        return;
      }
      // A stalled frame must not jump the story forward
      clock += Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      film.current?.seek(clock);
      if (clock < to) frame.current = requestAnimationFrame(step);
      else leave();
    };
    frame.current = requestAnimationFrame(step);
  }, [leave]);

  useEffect(() => {
    if (!svg.current) return;
    const made = createFilm(svg.current);
    film.current = made;
    let timer = 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      made.seek(FILM.end);
      timer = window.setTimeout(() => { markSeen(); done.current(); }, 900);
    } else if (mode === 'short') play(FILM.shortStart, FILM.shortEnd);
    else play(0, FILM.end);

    window.addEventListener('resize', made.resize);
    return () => {
      window.removeEventListener('resize', made.resize);
      window.clearTimeout(timer);
      cancelAnimationFrame(frame.current);
      quiet.current();
    };
  }, [mode, play]);

  const withSound = () => {
    setSound(true);
    quiet.current();
    quiet.current = playFilmSound();
    play(0, FILM.end);
  };

  return (
    <div ref={box} className="launch" role="dialog" aria-label="ParkIt opening">
      <svg ref={svg} className="launch__film" aria-hidden="true" />
      {!leaving && mode === 'full' && (
        <div className="launch__buttons">
          {!sound && <button type="button" onClick={withSound}>Play with sound</button>}
          <button type="button" onClick={leave}>Skip</button>
        </div>
      )}
    </div>
  );
};
