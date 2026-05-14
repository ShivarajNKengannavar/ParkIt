import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { RoutingService, RouteResult } from '../../../data/services/RoutingService';
import './MapView.css';

// ── Leaflet dynamic import ────────────────────
let L_lib: any = null;
let MapContainer: any = null;
let TileLayer: any = null;
let Marker: any = null;
let Popup: any = null;
let Circle: any = null;
let Polyline: any = null;
let ZoomControl: any = null;
let useMap: any = null;

try {
  L_lib = require('leaflet');
  const RL = require('react-leaflet');
  MapContainer = RL.MapContainer;
  TileLayer    = RL.TileLayer;
  Marker       = RL.Marker;
  Popup        = RL.Popup;
  Circle       = RL.Circle;
  Polyline     = RL.Polyline;
  ZoomControl  = RL.ZoomControl;
  useMap       = RL.useMap;

  delete (L_lib.Icon.Default.prototype as any)._getIconUrl;
  L_lib.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
} catch {}

const leafletReady = !!MapContainer;

// ── Custom user dot icon ──────────────────────
function makeUserIcon() {
  if (!L_lib) return null;
  return L_lib.divIcon({
    className: '',
    html: `<div style="
      width:18px;height:18px;border-radius:50%;
      background:#10312D;border:3px solid white;
      box-shadow:0 0 12px rgba(16, 49, 45, 0.4);
    "></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function makeCarIcon() {
  if (!L_lib) return null;
  return L_lib.divIcon({
    className: '',
    html: `<div style="
      width:34px;height:34px;border-radius:50%;
      background:rgba(16, 49, 45, 0.1);
      border:2px solid #10312D;
      display:flex;align-items:center;justify-content:center;
      font-size:16px;box-shadow:0 0 16px rgba(16, 49, 45, 0.2);
    ">🚗</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

// ── Map auto-fit component ────────────────────
function MapFitter({ positions }: { positions: [number, number][] }) {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const map = useMap ? useMap() : null;
  useEffect(() => {
    if (!map || positions.length < 2) return;
    try {
      map.fitBounds(positions, { padding: [48, 48], maxZoom: 17 });
    } catch {}
  }, [map, positions]);
  return null;
}

// ── Direction step icon ───────────────────────
function StepIcon({ maneuver }: { maneuver: string }) {
  const icons: Record<string, string> = {
    'depart': '🚶', 'arrive': '🚗', 'turn left': '↰', 'turn right': '↱',
    'bear left': '↖', 'bear right': '↗', 'sharp left': '⬅', 'sharp right': '➡',
    'uturn': '↩', 'straight': '↑',
  };
  const key = Object.keys(icons).find((k) => maneuver.toLowerCase().includes(k)) ?? 'straight';
  return <span className="map-view__step-icon">{icons[key]}</span>;
}

// ── Main component ────────────────────────────
export const MapView: React.FC = () => {
  const { state } = useParkContext();
  const { session, isOnline } = state;

  const [route, setRoute]           = useState<RouteResult | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeLoading, setLoading]  = useState(false);
  const [showSteps, setShowSteps]   = useState(false);
  const [expanded, setExpanded]     = useState(false);
  const watchRef = useRef<number | null>(null);
  const [liveUserCoords, setLiveUserCoords] = useState<[number,number] | null>(null);

  const carCoords = session.coordinates;
  const osmUrl = carCoords
    ? `https://www.openstreetmap.org/?mlat=${carCoords.lat}&mlon=${carCoords.lon}#map=17/${carCoords.lat}/${carCoords.lon}`
    : '#';

  // Start live GPS watch when navigation is active
  const startNavigation = useCallback(async () => {
    setRouteError(null);
    setLoading(true);
    if (!carCoords) { setLoading(false); return; }

    // Get current position first
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const userLat = pos.coords.latitude;
        const userLon = pos.coords.longitude;
        setLiveUserCoords([userLat, userLon]);

        const result = await RoutingService.getWalkingRoute(
          { lat: userLat, lon: userLon },
          { lat: carCoords.lat, lon: carCoords.lon }
        );
        setLoading(false);
        if (result.ok) {
          setRoute(result);
        } else {
          setRouteError(result.error);
        }
      },
      () => {
        setLoading(false);
        setRouteError('Could not get your current location. Enable GPS and try again.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );

    // Live watch for position updates
    if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => setLiveUserCoords([pos.coords.latitude, pos.coords.longitude]),
      () => {},
      { enableHighAccuracy: true, maximumAge: 4000 }
    );
  }, [carCoords]);

  const stopNavigation = useCallback(() => {
    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
    setRoute(null);
    setLiveUserCoords(null);
    setRouteError(null);
    setShowSteps(false);
  }, []);

  useEffect(() => () => {
    if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
  }, []);

  if (!carCoords) return null;

  const hasRoute  = route !== null;
  const isNavigating = hasRoute || routeLoading;

  // All positions for map bounds fitting
  const allPositions: [number, number][] = [
    [carCoords.lat, carCoords.lon],
    ...(liveUserCoords ? [liveUserCoords] : []),
  ];

  const carIcon  = makeCarIcon();
  const userIcon = makeUserIcon();

  return (
    <div className={`map-view glass animate-in ${expanded ? 'map-view--expanded' : ''}`}>

      {/* Header */}
      <div className="map-view__header">
        <div className="map-view__label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <polygon points="3 11 22 2 13 21 11 13 3 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Navigate Back
        </div>
        <div className="map-view__header-actions">
          <span className="map-view__badge">OSM · Free</span>
          <button className="map-view__expand-btn" onClick={() => setExpanded(!expanded)}>
            {expanded ? '⤡' : '⤢'}
          </button>
          <a className="map-view__ext" href={osmUrl} target="_blank" rel="noopener noreferrer">↗</a>
        </div>
      </div>

      {/* Route info bar */}
      {hasRoute && (
        <div className="map-view__route-bar">
          <div className="map-view__route-stat">
            <span className="map-view__route-val">
              {route.distanceMetres >= 1000
                ? `${(route.distanceMetres / 1000).toFixed(1)} km`
                : `${route.distanceMetres} m`}
            </span>
            <span className="map-view__route-key">distance</span>
          </div>
          <div className="map-view__route-divider" />
          <div className="map-view__route-stat">
            <span className="map-view__route-val">
              {Math.ceil(route.durationSeconds / 60)} min
            </span>
            <span className="map-view__route-key">walking</span>
          </div>
          <div className="map-view__route-divider" />
          <button className="map-view__steps-toggle" onClick={() => setShowSteps(!showSteps)}>
            {showSteps ? 'Hide steps' : `${route.steps.length} steps`}
          </button>
        </div>
      )}

      {/* Map */}
      <div className="map-view__container">
        {leafletReady ? (
          <MapContainer
            center={[carCoords.lat, carCoords.lon]}
            zoom={17}
            className="map-view__map"
            zoomControl={false}
            attributionControl={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            <ZoomControl position="bottomright" />

            {/* Car marker */}
            {carIcon ? (
              <Marker position={[carCoords.lat, carCoords.lon]} icon={carIcon}>
                <Popup>🚗 Your parked car</Popup>
              </Marker>
            ) : (
              <>
                <Circle center={[carCoords.lat, carCoords.lon]} radius={12}
                  color="#29D700" fillColor="#29D700" fillOpacity={0.2} weight={2} />
                <Marker position={[carCoords.lat, carCoords.lon]}>
                  <Popup>🚗 Your parked car</Popup>
                </Marker>
              </>
            )}

            {/* User position dot */}
            {liveUserCoords && userIcon && (
              <Marker position={liveUserCoords} icon={userIcon}>
                <Popup>📍 You are here</Popup>
              </Marker>
            )}

            {/* Walking route polyline */}
            {hasRoute && (
              <Polyline
                positions={route.coordinates}
                pathOptions={{
                  color: '#10312D',
                  weight: 5,
                  opacity: 0.9,
                  dashArray: '8 6',
                  lineCap: 'round',
                  lineJoin: 'round',
                }}
              />
            )}

            {/* Auto-fit bounds when navigating */}
            {isNavigating && <MapFitter positions={allPositions} />}
          </MapContainer>
        ) : (
          <div className="map-view__fallback">
            <p>Map unavailable</p>
            <a href={osmUrl} target="_blank" rel="noopener noreferrer" className="map-view__ext-link">
              Open in OpenStreetMap →
            </a>
          </div>
        )}
      </div>

      {/* Step-by-step directions */}
      {showSteps && hasRoute && (
        <div className="map-view__steps">
          {route.steps.map((step, i) => (
            <div key={i} className="map-view__step">
              <StepIcon maneuver={step.maneuver} />
              <div className="map-view__step-content">
                <span className="map-view__step-text">{step.instruction}</span>
                <span className="map-view__step-dist">
                  {step.distanceMetres > 0 ? `${step.distanceMetres} m` : ''}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Route error */}
      {routeError && (
        <div className="map-view__route-error">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          {routeError}
        </div>
      )}

      {/* CTA buttons */}
      <div className="map-view__actions">
        {!isNavigating ? (
          <button
            className="map-view__nav-btn"
            onClick={startNavigation}
            disabled={!isOnline || routeLoading}
          >
            {routeLoading ? (
              <><span className="map-view__spinner" /> Calculating route…</>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <polygon points="3 11 22 2 13 21 11 13 3 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Navigate Me Back
              </>
            )}
          </button>
        ) : (
          <button className="map-view__stop-btn" onClick={stopNavigation}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor"/>
            </svg>
            Stop Navigation
          </button>
        )}

        {!isOnline && (
          <span className="map-view__offline-note">Route needs internet. Map & GPS work offline.</span>
        )}
      </div>
    </div>
  );
};
