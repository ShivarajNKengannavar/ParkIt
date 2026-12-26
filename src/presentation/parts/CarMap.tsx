import React, { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';
import { useParkContext } from '../../core/hooks/useParkContext';
import { formatDistance } from '../../core/utils/formatters';
import { RouteResult, RoutingService } from '../../data/services/RoutingService';
import { BAY, CAR_BODY, CAR_GLASS, MARK } from '../brand/mark';

const carPin = L.divIcon({
  className: 'pin',
  html: `<svg viewBox="10 2 84 118" width="44" height="62"><path d="${MARK}" fill="#0b1f17" stroke="#0b1f17" stroke-width="4"/><circle cx="${BAY.x}" cy="${BAY.y}" r="${BAY.r}" fill="#2be07f"/><g transform="translate(${BAY.x} ${BAY.y})"><path d="${CAR_BODY}" fill="#0b1f17"/><path d="${CAR_GLASS}" fill="#2be07f"/></g></svg>`,
  iconSize: [44, 62],
  iconAnchor: [3, 60],
});
const youDot = L.divIcon({ className: 'you', iconSize: [20, 20], iconAnchor: [10, 10] });

/** Keep both you and the car in view, but only when the route changes, so you can still move the map. */
const Fit: React.FC<{ points: [number, number][]; when: string }> = ({ points, when }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { paddingTopLeft: [30, 74], paddingBottomRight: [54, 34], maxZoom: 18, animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, when]);
  return null;
};

export const CarMap: React.FC = () => {
  const { state } = useParkContext();
  const { session, userCurrentCoords: you, isOnline } = state;
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const car = session.coordinates;
  const carAt = useMemo<[number, number] | null>(() => (car ? [car.lat, car.lon] : null), [car]);

  if (!car || !carAt) return null;
  const youAt: [number, number] | null = you ? [you.lat, you.lon] : null;

  // Fit again each time you are about twice as far away, or half
  const reach = you && state.distanceToCarMetres ? Math.round(Math.log2(state.distanceToCarMetres + 8)) : 0;

  const plan = async () => {
    if (!you) { setProblem('Waiting for GPS. Try again in a moment.'); return; }
    setBusy(true);
    setProblem('');
    const result = await RoutingService.getWalkingRoute(you, car);
    setBusy(false);
    if (result.ok) setRoute(result); else setProblem(result.error);
  };

  return (
    <section className="block block--first">
      <div className="map">
        <MapContainer center={carAt} zoom={17} zoomControl={false} scrollWheelZoom={false}>
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
          {route
            ? <Polyline positions={route.coordinates} pathOptions={{ color: '#0c8f4c', weight: 6 }} />
            : youAt && <Polyline positions={[youAt, carAt]} pathOptions={{ color: '#0c8f4c', weight: 5, dashArray: '1 11' }} />}
          <Marker position={carAt} icon={carPin} alt="Your car" />
          {youAt && <Marker position={youAt} icon={youDot} alt="You" />}
          <Fit points={youAt ? [youAt, carAt] : [carAt]} when={`${!!route} ${reach}`} />
        </MapContainer>
        {!isOnline && <p className="map__offline">You're offline, so the map may be blank. The arrow still works.</p>}
      </div>
      {problem && <p className="notice">{problem}</p>}
      <div className="row row--even">
        {route
          ? <button type="button" className="button button--line" onClick={() => setRoute(null)}>Hide steps</button>
          : <button type="button" className="button button--line" onClick={plan} disabled={!isOnline || busy}>{busy ? 'Working it out' : 'Show steps'}</button>}
        <a className="button button--line" target="_blank" rel="noopener noreferrer"
          href={`https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${car.lat},${car.lon}`}>Google Maps</a>
      </div>
      {route && (
        <ol className="steps">
          {route.steps.map((s, i) => (
            <li key={i}>{s.instruction}{s.distanceMetres > 0 && <span>{formatDistance(s.distanceMetres)}</span>}</li>
          ))}
        </ol>
      )}
    </section>
  );
};
