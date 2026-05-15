import React from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { MapPin, ShieldAlert } from 'lucide-react';
import './PermissionGuard.css';

export const PermissionGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, requestLocation } = useParkContext();
  const { locationPermission } = state;

  if (locationPermission === 'granted') {
    return <>{children}</>;
  }

  // Initial loading/splash state (Professional transition)
  if (locationPermission === 'unknown' || locationPermission === 'requesting') {
    return (
      <div className="perm-guard perm-guard--splash">
        <div className="perm-guard__content">
          <img src="/ParkIt-Logo.png" alt="Logo" className="perm-guard__logo-animate" />
          <div className="perm-guard__loader" />
          <p className="perm-guard__status-text">Initialising Satellite Uplink...</p>
        </div>
      </div>
    );
  }

  // Only show the "professional ask" if we actually need permission (new user or denied)
  return (
    <div className="perm-guard animate-in">
      <div className="perm-guard__content glass">
        <div className="perm-guard__header">
          <div className="perm-guard__badge">Security Protocol</div>
          <h2 className="perm-guard__title">GPS Authorization Required</h2>
          <p className="perm-guard__desc">
            To provide precise AR tracking and millimetric parking accuracy, 
            ParkIt requires high-precision satellite telemetry.
          </p>
        </div>

        <div className="perm-guard__features">
          <div className="perm-guard__feature">
            <span>📍</span>
            <div>
              <strong>Millimetric Precision</strong>
              <p>Locate your vehicle in multi-level structures.</p>
            </div>
          </div>
          <div className="perm-guard__feature">
            <span>🎯</span>
            <div>
              <strong>AR Guidance</strong>
              <p>Visual pathfinding to your exact parking coordinates.</p>
            </div>
          </div>
        </div>

        <button 
          className="perm-guard__btn"
          onClick={requestLocation}
        >
          Grant Secure Access
        </button>
        
        <p className="perm-guard__privacy">
          Your location data is stored locally and never shared with 3rd parties.
        </p>
      </div>
    </div>
  );
};
