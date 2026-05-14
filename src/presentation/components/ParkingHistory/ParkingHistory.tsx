import React, { useState } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { HistoryEntry } from '../../../core/models/ParkState';
import { formatCoords } from '../../../core/utils/formatters';
import './ParkingHistory.css';

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function duration(entry: HistoryEntry): string {
  const ms = entry.clearedAt - entry.parkedAt;
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export const ParkingHistory: React.FC = () => {
  const { state, dispatch } = useParkContext();
  const { history, vehicles } = state;
  const [expanded, setExpanded] = useState<string | null>(null);

  if (history.length === 0) {
    return (
      <div className="phist fade-in">
        <div className="phist__empty glass">
          <div className="phist__empty-scan" />
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="var(--accent-cyan)" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="12" cy="12" r="5" stroke="var(--accent-cyan)" strokeWidth="1.5"/>
          </svg>
          <span className="phist__empty-title">Archive Null</span>
          <span className="phist__empty-sub">No historical sessions recorded in current registry</span>
        </div>
      </div>
    );
  }

  return (
    <div className="phist">
      <div className="phist__header">
        <div className="phist__label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
            <path d="M7 8h10M7 12h10M7 16h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Registry Audit
        </div>
        <button className="phist__clear-all" onClick={() => dispatch({ type: 'CLEAR_HISTORY' })}>
          Purge Log
        </button>
      </div>

      <div className="phist__list">
        <div className="phist__chronicle-line" />
        {history.map((entry, idx) => {
          const vehicle = vehicles.find((v) => v.id === entry.vehicleId);
          const isOpen = expanded === entry.id;
          return (
            <div key={entry.id} className={`phist__entry animate-in`} style={{ animationDelay: `${idx * 0.05}s` }}>
              <div className="phist__entry-node" />
              <button className={`phist__entry-card glass ${isOpen ? 'phist__entry-card--open' : ''}`} onClick={() => setExpanded(isOpen ? null : entry.id)}>
                <div className="phist__entry-main">
                  <div className="phist__entry-head">
                    <span className="phist__entry-date">{formatDate(entry.parkedAt)}</span>
                    <span className="phist__entry-dur">{duration(entry)}</span>
                  </div>
                  
                  <div className="phist__entry-body">
                    <div className="phist__entry-vehicle">
                      <span className="phist__entry-icon">{vehicle?.icon ?? '🚗'}</span>
                      <span className="phist__entry-vname">{vehicle?.name ?? 'My Car'}</span>
                    </div>
                    
                    <div className="phist__entry-meta">
                      {entry.floor || entry.zone ? (
                        <>
                          {entry.floor && <span className="tag">FL: {entry.floor}</span>}
                          {entry.zone && <span className="tag">ZN: {entry.zone}</span>}
                        </>
                      ) : (
                        <span className="phist__no-details">No telemetry saved</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className={`phist__entry-arrow ${isOpen ? 'phist__entry-arrow--open' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </button>

              {isOpen && (
                <div className="phist__entry-expansion glass fade-in">
                  <div className="phist__detail-grid">
                    {entry.coordinates && (
                      <div className="phist__detail-box">
                        <label>Coordinates</label>
                        <code>{formatCoords(entry.coordinates.lat, entry.coordinates.lon)}</code>
                      </div>
                    )}
                    {entry.note && (
                      <div className="phist__detail-box phist__detail-box--full">
                        <label>Manual Note</label>
                        <p>{entry.note}</p>
                      </div>
                    )}
                    {entry.photoPath && (
                      <div className="phist__detail-box phist__detail-box--full">
                        <label>Visual Evidence</label>
                        <div className="phist__photo-wrap">
                          <img src={entry.photoPath} alt="Evidence" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="phist__detail-footer">
                    {entry.coordinates && (
                      <a
                        className="phist__btn phist__btn--nav"
                        href={`https://www.openstreetmap.org/?mlat=${entry.coordinates.lat}&mlon=${entry.coordinates.lon}#map=17/${entry.coordinates.lat}/${entry.coordinates.lon}`}
                        target="_blank" rel="noopener noreferrer"
                      >Open Map</a>
                    )}
                    <button
                      className="phist__btn phist__btn--del"
                      onClick={(e) => {
                        e.stopPropagation();
                        dispatch({ type: 'DELETE_HISTORY_ENTRY', payload: entry.id });
                      }}
                    >Delete Entry</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
