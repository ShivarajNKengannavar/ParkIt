import React, { useEffect, useState } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { Navigation2 } from 'lucide-react';
import './LiveDistanceBar.css';

export const LiveDistanceBar: React.FC = () => {
  const { state } = useParkContext();
  const { distanceToCarMetres, userCurrentCoords, session } = state;
  const [bearing, setBearing] = useState<number>(0);

  useEffect(() => {
    if (!userCurrentCoords || !session.coordinates) return;

    const lat1 = userCurrentCoords.lat * Math.PI / 180;
    const lon1 = userCurrentCoords.lon * Math.PI / 180;
    const lat2 = session.coordinates.lat * Math.PI / 180;
    const lon2 = session.coordinates.lon * Math.PI / 180;

    const y = Math.sin(lon2 - lon1) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) -
              Math.sin(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1);
    const θ = Math.atan2(y, x);
    const brng = (θ * 180 / Math.PI + 360) % 360;
    
    setBearing(brng);
  }, [userCurrentCoords, session.coordinates]);

  if (!distanceToCarMetres || !session.coordinates) return null;

  const getProximityColor = () => {
    if (distanceToCarMetres < 20) return 'var(--accent-cyan)';
    if (distanceToCarMetres < 100) return 'var(--accent-teal)';
    return 'var(--text-muted)';
  };

  return (
    <div className="distance-bar">
      <div className="distance-bar__track">
        <div 
          className="distance-bar__progress" 
          style={{ 
            width: `${Math.max(0, 100 - (distanceToCarMetres / 5))} %`, // Example scaling
            background: getProximityColor()
          }}
        />
      </div>
      <div className="distance-bar__content">
        <div className="distance-bar__stats">
          <div className="distance-bar__dist">
            <span className="distance-bar__num">{distanceToCarMetres}</span>
            <span className="distance-bar__unit">metres away</span>
          </div>
          <div className="distance-bar__eta">
            <span>Walking ETA: {Math.ceil(distanceToCarMetres / 80)} min</span>
          </div>
        </div>
        <div 
          className="distance-bar__arrow"
          style={{ transform: `rotate(${bearing}deg)` }}
        >
          <Navigation2 size={24} fill="currentColor" />
        </div>
      </div>
    </div>
  );
};
