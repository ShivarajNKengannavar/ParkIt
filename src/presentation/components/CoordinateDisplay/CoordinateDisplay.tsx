import React from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { formatCoords, formatTime } from '../../../core/utils/formatters';
import './CoordinateDisplay.css';

export const CoordinateDisplay: React.FC = () => {
  const { state, requestLocation } = useParkContext();
  const { session, isLocating, locationPermission, error } = state;

  const hasCoords = session.coordinates !== null;

  return (
    <div className="coord-display-mini">
      <div className="coord-display-mini__header">
        <div className="coord-display-mini__label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="coord-icon">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor"/>
          </svg>
          GPS Synchronization
        </div>
        {!hasCoords && !isLocating && (
          <button className="coord-display-mini__btn" onClick={requestLocation}>
            Sync GPS
          </button>
        )}
      </div>

      <div className="coord-display-mini__body">
        {isLocating ? (
          <div className="coord-display-mini__status coord-display-mini__status--locating">
            <span className="coord-display-mini__spinner" />
            Acquiring high-precision signal…
          </div>
        ) : hasCoords && session.coordinates ? (
          <div className="coord-display-mini__data">
            <div className="coord-display-mini__main">
              <span className="coord-display-mini__coords">
                {formatCoords(session.coordinates.lat, session.coordinates.lon)}
              </span>
              <span className="coord-display-mini__accuracy">
                ±{Math.round(session.coordinates.accuracy || 0)}m
              </span>
            </div>
            <button className="coord-display-mini__refresh" onClick={requestLocation}>
              Refresh Position
            </button>
          </div>
        ) : (
          <div className="coord-display-mini__status coord-display-mini__status--error">
            {error || (locationPermission === 'denied' ? 'Signal Blocked (Permission)' : 'No GNSS Data Cached')}
          </div>
        )}
      </div>
    </div>
  );
};
