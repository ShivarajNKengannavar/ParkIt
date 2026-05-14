import React, { useState, useEffect } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { NotificationService } from '../../../core/utils/notifications';
import './ParkingTimer.css';

function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

const PRESETS = [30, 60, 90, 120];

export const ParkingTimer: React.FC = () => {
  const { state, dispatch } = useParkContext();
  const { session } = state;
  const [elapsed, setElapsed] = useState(0);
  const [customMin, setCustomMin] = useState('');

  useEffect(() => {
    if (!session.parkedAt) return;
    const id = setInterval(() => setElapsed(Date.now() - session.parkedAt!), 1000);
    return () => clearInterval(id);
  }, [session.parkedAt]);

  const setAlert = async (mins: number) => {
    await NotificationService.requestPermission();
    dispatch({ type: 'SET_TIMER_ALERT', payload: mins });
  };

  const clearAlert = () => dispatch({ type: 'SET_TIMER_ALERT', payload: null });

  const alertSet = session.timerAlertMinutes !== null;
  const alertFired = session.timerAlertFired;
  const elapsedMin = session.parkedAt ? (Date.now() - session.parkedAt) / 60_000 : 0;
  const pct = alertSet ? Math.min((elapsedMin / session.timerAlertMinutes!) * 100, 100) : 0;

  return (
    <div className="ptimer glass animate-in">
      <div className="ptimer__header">
        <div className="ptimer__label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Chrono Registry
        </div>
        {alertSet && (
          <div className="ptimer__alert-badge">
            <span className="pulse-dot" />
            {session.timerAlertMinutes}M Watch
          </div>
        )}
      </div>

      <div className="ptimer__display">
        <div className="ptimer__time-block">
          <span className="ptimer__val">{session.parkedAt ? formatDuration(elapsed) : '00:00:00'}</span>
          <span className="ptimer__sub">Elapsed Registry Time</span>
        </div>
      </div>

      <div className="ptimer__metrics">
        {alertSet ? (
          <div className="ptimer__watch">
            <div className="ptimer__progress-container">
              <div className="ptimer__progress-bar">
                <div 
                  className={`ptimer__progress-fill ${pct >= 100 ? 'ptimer__progress-fill--fired' : ''}`} 
                  style={{ width: `${pct}%` }} 
                />
              </div>
              <div className="ptimer__watch-meta">
                <span>{Math.round(pct)}% Complete</span>
                <span>{session.timerAlertMinutes}min Target</span>
              </div>
            </div>
            <button className="ptimer__btn-purge" onClick={clearAlert}>
              Abort Watch
            </button>
          </div>
        ) : (
          <div className="ptimer__setup">
            <div className="ptimer__preset-grid">
              {PRESETS.map((m) => (
                <button key={m} className="ptimer__preset-cell" onClick={() => setAlert(m)}>
                  {m}M
                </button>
              ))}
            </div>
            <div className="ptimer__custom-field">
              <input 
                type="number" 
                placeholder="Custom Min" 
                value={customMin}
                onChange={(e) => setCustomMin(e.target.value)}
              />
              <button onClick={() => { if (customMin) { setAlert(parseInt(customMin)); setCustomMin(''); }}}>
                Set
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
