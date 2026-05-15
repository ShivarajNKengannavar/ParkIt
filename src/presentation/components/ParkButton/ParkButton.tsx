import React, { useState, useEffect } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { formatElapsed } from '../../../core/utils/formatters';
import './ParkButton.css';

export const ParkButton: React.FC = () => {
  const { state, handlePark, handleClear, requestLocation } = useParkContext();
  const { session, isSaving, isLocating } = state;
  const isParked = session.status === 'Parked';

  // Live timer for elapsed time
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!isParked) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [isParked]);

  const onPark = async () => {
    if (!session.coordinates) {
      await requestLocation();
    }
    handlePark();
  };

  if (isParked) {
    return (
      <div className="park-button__parked-state animate-in">
        <div className="park-button__core park-button__core--parked">
          <div className="park-button__pulse-ring" />
          <div className="park-button__pulse-ring park-button__pulse-ring--delay" />
          <div className="park-button__core-inner">
             <span className="park-button__duration">
               {formatElapsed(session.parkedAt || now)}
             </span>
             <span className="park-button__duration-label">Elapsed Time</span>
          </div>
        </div>

        <div className="park-button__status-card glass">
          <div className="park-button__status-header">
            <span className="park-button__status-badge">System Live</span>
            <div className="park-button__location-tag">
              {session.floor && <span className="floor">{session.floor}</span>}
              {session.zone && <span className="zone">{session.zone}</span>}
            </div>
          </div>
          
          <button className="park-button__clear-btn" onClick={handleClear}>
            Release Session
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="park-button__container animate-in">
      <div className="park-button__core-wrap">
        <div className="park-button__ring park-button__ring--outer" />
        <div className="park-button__ring park-button__ring--inner" />
        
        <button
          className="park-button__core-btn"
          onClick={onPark}
          disabled={isSaving || isLocating}
        >
          <div className="park-button__core-content">
            {isSaving || isLocating ? (
              <div className="park-button__loader" />
            ) : (
              <div className="park-button__vehicle-mark">
                {state.vehicles.find(v => v.id === state.activeVehicleId)?.icon || (
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 2.5C2.1 11 2 11.5 2 12v4c0 .6.4 1 1 1h2" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="7" cy="17" r="2" stroke="white" strokeWidth="2"/>
                    <path d="M9 17h6" stroke="white" strokeWidth="2"/>
                    <circle cx="17" cy="17" r="2" stroke="white" strokeWidth="2"/>
                  </svg>
                )}
              </div>
            )}
          </div>
        </button>
      </div>
      
      <div className="park-button__label-group">
        <span className="park-button__main-label">
          {isLocating ? 'Calibrating GNSS…' : isSaving ? 'Registering Asset…' : 'Initiate Parking'}
        </span>
        <span className="park-button__sub-label">Tap core to log current coordinates</span>
      </div>
    </div>
  );
};
