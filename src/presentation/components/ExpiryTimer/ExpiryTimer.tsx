import React, { useState, useEffect } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { Clock, Trash2 } from 'lucide-react';
import { NotificationService } from '../../../core/utils/notifications';
import './ExpiryTimer.css';

export const ExpiryTimer: React.FC = () => {
  const { state, dispatch } = useParkContext();
  const { expiryTime, expiryFired, status } = state.session;
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [percent, setPercent] = useState<number>(100);

  useEffect(() => {
    if (status !== 'Parked' || !expiryTime) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = expiryTime - now;

      if (diff <= 0) {
        setTimeLeft(0);
        setPercent(0);
        if (!expiryFired) {
          NotificationService.fire('🚨 Parking Expired!', 'Your parking time is up!');
          dispatch({ type: 'SET_EXPIRY_FIRED' });
        }
        clearInterval(interval);
      } else {
        setTimeLeft(diff);
        // Assuming max timer is 24h for percentage (or just use total duration if we had it)
        // Let's just show the ring filling down
        const total = expiryTime - (state.session.parkedAt || now);
        const p = Math.max(0, Math.min(100, (diff / total) * 100));
        setPercent(p);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiryTime, status, expiryFired, state.session.parkedAt, dispatch]);

  const handleSetTimer = (minutes: number) => {
    const time = Date.now() + minutes * 60000;
    dispatch({ type: 'SET_EXPIRY_TIME', payload: time });
  };

  const handleClear = () => {
    dispatch({ type: 'SET_EXPIRY_TIME', payload: null });
  };

  if (status !== 'Parked') return null;

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    return `${h > 0 ? h + 'h ' : ''}${m % 60}m ${s % 60}s`;
  };

  return (
    <div className="expiry-timer">
      {!expiryTime ? (
        <div className="expiry-timer__setup">
          <div className="expiry-timer__header">
            <Clock size={16} />
            <span>Set Expiry Timer</span>
          </div>
          <div className="expiry-timer__presets">
            {[15, 30, 60, 120].map(m => (
              <button key={m} onClick={() => handleSetTimer(m)}>
                {m >= 60 ? `${m/60}h` : `${m}m`}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="expiry-timer__active">
          <div className="expiry-timer__ring">
            <svg viewBox="0 0 100 100">
              <circle className="expiry-timer__ring-bg" cx="50" cy="50" r="45" />
              <circle 
                className="expiry-timer__ring-progress" 
                cx="50" cy="50" r="45" 
                style={{ strokeDashoffset: 283 - (283 * percent) / 100 }}
              />
            </svg>
            <div className="expiry-timer__value">
              <span className="expiry-timer__time">{formatTime(timeLeft)}</span>
              <span className="expiry-timer__label">remaining</span>
            </div>
          </div>
          <button className="expiry-timer__clear" onClick={handleClear}>
            <Trash2 size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
