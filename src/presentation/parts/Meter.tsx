import React, { useEffect, useState } from 'react';
import { useParkContext } from '../../core/hooks/useParkContext';
import { formatClock, formatLeft } from '../../core/utils/formatters';
import { NotificationService } from '../../core/utils/notifications';

const CHOICES = [30, 60, 120, 180];

/** How long the ticket lasts. It warns you ten minutes before, and again when time is up. */
export const Meter: React.FC = () => {
  const { state: { session }, dispatch } = useParkContext();
  const { expiryTime, parkedAt } = session;
  const [now, setNow] = useState(Date.now());
  const [own, setOwn] = useState('');
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    if (!expiryTime) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [expiryTime]);

  const start = async (minutes: number) => {
    if (!(minutes > 0)) return;
    const endsAt = Date.now() + minutes * 60000;
    // Ask first, so reminders are allowed by the time this one is set
    setQuiet(!(await NotificationService.requestPermission()));
    setNow(Date.now());
    setOwn('');
    dispatch({ type: 'SET_EXPIRY_TIME', payload: endsAt });
  };

  if (expiryTime) {
    const left = expiryTime - now;
    const total = Math.max(1, expiryTime - (parkedAt ?? now));
    const level = left <= 0 ? 'over' : left < 10 * 60000 ? 'soon' : 'fine';
    return (
      <section className={`block meter meter--${level}`}>
        <h2>Parking time</h2>
        <p className="meter__left" role="timer">{left > 0 ? formatLeft(left) : 'Time is up'}</p>
        <div className="meter__bar"><i style={{ width: `${Math.max(0, Math.min(100, (left / total) * 100))}%` }} /></div>
        <div className="row">
          <p>{left > 0 ? `Ends at ${formatClock(expiryTime)}` : `Ended at ${formatClock(expiryTime)}`}</p>
          <button type="button" className="link" onClick={() => dispatch({ type: 'SET_EXPIRY_TIME', payload: null })}>
            {left > 0 ? 'Stop' : 'Set again'}
          </button>
        </div>
        {quiet && <p className="hint">Notifications are off, so keep an eye on the time here.</p>}
      </section>
    );
  }

  return (
    <section className="block">
      <h2>Paid parking?</h2>
      <p className="hint">Get a reminder 10 minutes before your time is over.</p>
      <div className="choices">
        {CHOICES.map((m) => (
          <button key={m} type="button" onClick={() => start(m)}>{m < 60 ? `${m} min` : `${m / 60} h`}</button>
        ))}
      </div>
      <form className="own" onSubmit={(e) => { e.preventDefault(); start(parseInt(own, 10)); }}>
        <input type="number" inputMode="numeric" min="1" max="1440" placeholder="Other, in minutes" aria-label="Minutes"
          value={own} onChange={(e) => setOwn(e.target.value)} />
        <button type="submit" className="button button--line" disabled={!own}>Set</button>
      </form>
    </section>
  );
};
