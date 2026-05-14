import React from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { NotificationService } from '../../../core/utils/notifications';
import './GeofenceAlert.css';

function formatDistance(m: number | null): string {
  if (m === null) return '--';
  if (m >= 1000) return `${(m / 1000).toFixed(1)} km`;
  return `${m} m`;
}

export const GeofenceAlert: React.FC = () => {
  const { state, dispatch } = useParkContext();
  const { geofenceActive, distanceToCarMetres, session } = state;

  if (!session.coordinates) return null;

  const toggle = async () => {
    if (!geofenceActive) {
      await NotificationService.requestPermission();
    }
    dispatch({ type: 'SET_GEOFENCE', payload: !geofenceActive });
  };

  const isClose = distanceToCarMetres !== null && distanceToCarMetres < 50;

  return (
    <div className={`geofence glass animate-in ${geofenceActive ? 'geofence--active' : ''}`}>
      <div className="geofence__header">
        <div className="geofence__label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Geofence Alert
        </div>
        <button
          className={`geofence__toggle ${geofenceActive ? 'geofence__toggle--on' : ''}`}
          onClick={toggle}
          aria-label={geofenceActive ? 'Disable geofence' : 'Enable geofence'}
        >
          <span className="geofence__toggle-knob" />
        </button>
      </div>

      {geofenceActive ? (
        <div className="geofence__live">
          <div className="geofence__dist-wrap">
            <div className={`geofence__dist-val ${isClose ? 'geofence__dist-val--close' : ''}`}>
              {formatDistance(distanceToCarMetres)}
            </div>
            <span className="geofence__dist-label">from your car</span>
          </div>
          {isClose && (
            <div className="geofence__close-badge">
              <span className="geofence__close-dot" />
              Car nearby!
            </div>
          )}
          {distanceToCarMetres === null && (
            <p className="geofence__acquiring">
              <span className="geofence__spinner" />
              Acquiring position…
            </p>
          )}
          <p className="geofence__hint">You'll be notified when within 50m of your car.</p>
        </div>
      ) : (
        <p className="geofence__off-hint">
          Enable to get notified when you walk back near your car.
        </p>
      )}
    </div>
  );
};
