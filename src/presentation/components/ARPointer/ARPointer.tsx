import React, { useState, useEffect, useRef } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { bearing, haversineDistance } from '../../../core/utils/geoMath';
import './ARPointer.css';

export const ARPointer: React.FC = () => {
  const { state } = useParkContext();
  const { session, userCurrentCoords } = state;
  const [heading, setHeading] = useState<number | null>(null);
  const [supported, setSupported] = useState(true);
  const [active, setActive] = useState(false);
  const listenerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  useEffect(() => {
    if (!window.DeviceOrientationEvent) setSupported(false);
  }, []);

  const start = async () => {
    // iOS 13+ requires permission
    const DevOrient = window.DeviceOrientationEvent as any;
    if (typeof DevOrient.requestPermission === 'function') {
      const perm = await DevOrient.requestPermission();
      if (perm !== 'granted') { setSupported(false); return; }
    }
    listenerRef.current = (e: DeviceOrientationEvent) => {
      const alpha = (e as any).webkitCompassHeading ?? e.alpha;
      if (alpha !== null) setHeading(alpha);
    };
    window.addEventListener('deviceorientationabsolute', listenerRef.current as EventListener, true);
    window.addEventListener('deviceorientation', listenerRef.current as EventListener, true);
    setActive(true);
  };

  const stop = () => {
    if (listenerRef.current) {
      window.removeEventListener('deviceorientationabsolute', listenerRef.current as EventListener, true);
      window.removeEventListener('deviceorientation', listenerRef.current as EventListener, true);
    }
    setActive(false);
    setHeading(null);
  };

  if (!session.coordinates || !supported) return null;

  const userCoords = userCurrentCoords ?? session.coordinates; // fallback to car coords
  const bearingToCar = bearing(
    userCoords.lat, userCoords.lon,
    session.coordinates.lat, session.coordinates.lon
  );
  const dist = userCurrentCoords
    ? haversineDistance(userCurrentCoords.lat, userCurrentCoords.lon, session.coordinates.lat, session.coordinates.lon)
    : null;

  // Rotate arrow: bearing to car minus device heading
  const arrowRotation = heading !== null ? bearingToCar - heading : 0;

  // Directional instruction
  const getInstruction = () => {
    if (heading === null) return 'Awaiting Heading...';
    const diff = (bearingToCar - heading + 540) % 360 - 180;
    if (Math.abs(diff) < 20) return 'Straight Ahead';
    if (Math.abs(diff) > 160) return 'Turn Around';
    return diff > 0 ? `Turn Right ${Math.round(diff)}°` : `Turn Left ${Math.round(Math.abs(diff))}°`;
  };

  // Vertical guidance (Flyover/Level check)
  const getVerticalGuidance = () => {
    if (!userCurrentCoords?.altitude || !session.coordinates?.altitude) return null;
    const diff = userCurrentCoords.altitude - session.coordinates.altitude;
    if (Math.abs(diff) < 4) return 'On Level';
    return diff > 0 ? 'Descending (Vehicle Below)' : 'Ascending (Vehicle Above)';
  };

  return (
    <div className={`arpointer glass fade-in ${active ? 'arpointer--active' : ''}`}>
      <div className="arpointer__header">
        <div className="arpointer__label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <polygon points="3 11 22 2 13 21 11 13 3 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Haptic Guidance
        </div>
        <button
          className={`arpointer__toggle-btn ${active ? 'arpointer__toggle-btn--on' : ''}`}
          onClick={active ? stop : start}
        >
          {active ? 'Stop' : 'Engage'}
        </button>
      </div>

      {active ? (
        <div className="arpointer__content">
          <div className="arpointer__instruction">
            {getInstruction()}
          </div>
          
          <div className="arpointer__compass">
            <div className="arpointer__compass-ring">
              <div
                className="arpointer__arrow-wrap"
                style={{ transform: `rotate(${arrowRotation}deg)` }}
              >
                <svg className="arpointer__arrow" width="56" height="56" viewBox="0 0 48 48" fill="none">
                  <path d="M24 6 L30 38 L24 34 L18 38 Z" fill="var(--accent-cyan)" />
                </svg>
              </div>
            </div>
          </div>

          <div className="arpointer__metrics">
            {dist !== null && (
              <div className={`arpointer__dist ${dist < 20 ? 'arpointer__dist--close' : ''}`}>
                <span className="arpointer__dist-val">
                  {dist >= 1000 ? `${(dist / 1000).toFixed(1)}km` : `${Math.round(dist)}m`}
                </span>
                <span className="arpointer__dist-label">to objective</span>
              </div>
            )}
            
            {getVerticalGuidance() && (
              <div className="arpointer__vertical">
                <span className="arpointer__vertical-icon">{userCurrentCoords!.altitude! > session.coordinates!.altitude! ? '▼' : '▲'}</span>
                <span className="arpointer__vertical-text">{getVerticalGuidance()}</span>
              </div>
            )}
          </div>

          {session.floor && (
            <div className="arpointer__floor-hint">
              Target Floor: <span className="highlight">{session.floor}</span>
              {session.zone && ` · Zone: ${session.zone}`}
            </div>
          )}
        </div>
      ) : (
        <div className="arpointer__off-state">
          <p className="arpointer__off-hint">
            Engage real-time AR tracking for precise, haptic-assisted recovery.
          </p>
          
          <button className="arpointer__engage-primary-btn" onClick={start}>
            Engage Tracking
          </button>

          <div className="arpointer__features">
            <span>• 360° Compass</span>
            <span>• Elevation Tracking</span>
            <span>• Proximity Cues</span>
          </div>
        </div>
      )}
    </div>
  );
};
