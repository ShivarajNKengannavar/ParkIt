import React, { useEffect, useState } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { MapPin, RefreshCw } from 'lucide-react';
import './NearbyLandmark.css';

export const NearbyLandmark: React.FC = () => {
  const { state } = useParkContext();
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const coords = state.session.coordinates;
    if (state.session.status !== 'Parked' || !coords) return;

    const fetchAddress = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lon}&zoom=18&addressdetails=1`,
          { headers: { 'User-Agent': 'ParkIt-App' } }
        );
        const data = await res.json();
        
        // Extract useful part
        const addr = data.address;
        const main = addr.road || addr.suburb || addr.city || 'Unknown location';
        const detail = addr.house_number ? `${addr.house_number}, ${main}` : main;
        
        setAddress(detail);
      } catch (e) {
        setAddress('Could not fetch address');
      } finally {
        setLoading(false);
      }
    };

    fetchAddress();
  }, [state.session.coordinates, state.session.status]);

  if (state.session.status !== 'Parked') return null;

  return (
    <div className="landmark glass animate-in">
      <div className="landmark__radar">
        {loading ? (
          <div className="landmark__scanner" />
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="var(--accent-cyan)" strokeWidth="2" strokeDasharray="4 4"/>
            <path d="M12 12l4-4" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="12" cy="12" r="2" fill="var(--accent-cyan)"/>
          </svg>
        )}
      </div>
      <div className="landmark__content">
        <div className="landmark__header">
          <span className="landmark__label">Environmental POI</span>
          <span className="landmark__status">{loading ? 'Scanning Registry...' : 'Telemetry Valid'}</span>
        </div>
        <div className="landmark__value-wrap">
          <span className="landmark__value">{address || 'Awaiting coordinates...'}</span>
          <div className="landmark__poi-tag">POI-1</div>
        </div>
      </div>
    </div>
  );
};
