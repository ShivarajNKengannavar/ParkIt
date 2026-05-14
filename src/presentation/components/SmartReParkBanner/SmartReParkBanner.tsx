import React, { useState, useEffect, useRef } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { MapPin, Check, X } from 'lucide-react';
import './SmartReParkBanner.css';

export const SmartReParkBanner: React.FC = () => {
  const { state, handlePark } = useParkContext();
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const lastCoordsRef = useRef<{ lat: number; lon: number } | null>(null);
  const stationaryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (state.session.status === 'Parked' || dismissed || !state.userCurrentCoords) {
      setShow(false);
      return;
    }

    const { lat, lon } = state.userCurrentCoords;
    
    if (!lastCoordsRef.current) {
      lastCoordsRef.current = { lat, lon };
      return;
    }

    const dist = Math.sqrt(
      Math.pow(lat - lastCoordsRef.current.lat, 2) + 
      Math.pow(lon - lastCoordsRef.current.lon, 2)
    );

    // If moved more than ~10 meters (approx), reset timer
    if (dist > 0.0001) {
      lastCoordsRef.current = { lat, lon };
      if (stationaryTimerRef.current) clearTimeout(stationaryTimerRef.current);
      setShow(false);
      
      stationaryTimerRef.current = setTimeout(() => {
        setShow(true);
      }, 30000); // 30 seconds stationary
    }
  }, [state.userCurrentCoords, state.session.status, dismissed]);

  if (!show) return null;

  return (
    <div className="smart-repark">
      <div className="smart-repark__content">
        <div className="smart-repark__icon">
          <MapPin size={20} />
        </div>
        <div className="smart-repark__text">
          <h4>Stationary detected</h4>
          <p>Did you just park here?</p>
        </div>
        <div className="smart-repark__actions">
          <button className="smart-repark__btn smart-repark__btn--confirm" onClick={() => { handlePark(); setShow(false); }}>
            <Check size={18} />
          </button>
          <button className="smart-repark__btn smart-repark__btn--cancel" onClick={() => { setDismissed(true); setShow(false); }}>
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
