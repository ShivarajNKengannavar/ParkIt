import React, { useEffect, useState, useCallback } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { RefreshCw, MapPin } from 'lucide-react';
import './NearbyLandmark.css';

export const NearbyLandmark: React.FC = () => {
  const { state } = useParkContext();
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAddress = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
        { headers: { 'User-Agent': 'ParkIt-App' } }
      );
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();
      
      const addr = data.address;
      if (!addr) throw new Error('No address found');

      const main = addr.road || addr.suburb || addr.city || addr.town || 'Unknown Street';
      const detail = addr.house_number ? `${addr.house_number}, ${main}` : main;
      
      setAddress(detail);
      // Cache for current session
      sessionStorage.setItem('last_park_address', detail);
    } catch (e) {
      setError('Service Unavailable');
      setAddress(sessionStorage.getItem('last_park_address') || 'Location Registered');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const coords = state.session.coordinates;
    if (state.session.status !== 'Parked' || !coords) {
      setAddress(null);
      return;
    }

    const cached = sessionStorage.getItem('last_park_address');
    if (cached) {
      setAddress(cached);
    } else {
      fetchAddress(coords.lat, coords.lon);
    }
  }, [state.session.coordinates, state.session.status, fetchAddress]);

  if (state.session.status !== 'Parked') return null;

  return (
    <div className="landmark glass animate-in">
      <div className="landmark__radar">
        {loading ? (
          <div className="landmark__scanner" />
        ) : (
          <div className="landmark__icon-wrap">
            <MapPin size={18} color="var(--accent-cyan)" />
          </div>
        )}
      </div>
      <div className="landmark__content">
        <div className="landmark__header">
          <span className="landmark__label">Environmental POI</span>
          <button 
            className="landmark__refresh-btn" 
            onClick={() => state.session.coordinates && fetchAddress(state.session.coordinates.lat, state.session.coordinates.lon)}
            disabled={loading}
          >
            <RefreshCw size={10} className={loading ? 'spin' : ''} />
          </button>
        </div>
        <div className="landmark__value-wrap">
          <span className={`landmark__value ${error ? 'landmark__value--err' : ''}`}>
            {loading ? 'Analyzing...' : address || 'Awaiting GNSS Sync...'}
          </span>
          <div className="landmark__poi-tag">POI-1</div>
        </div>
        {error && !address && <span className="landmark__error-hint">Check internet connection</span>}
      </div>
    </div>
  );
};
