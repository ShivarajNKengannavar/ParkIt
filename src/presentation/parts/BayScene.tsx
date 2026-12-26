import React from 'react';
import { VehicleProfile } from '../../core/models/ParkState';
import { CarTop } from './CarTop';

/** A row of bays seen from above. Yours is the middle one: empty until you park, then your car drives in. */
export const BayScene: React.FC<{ parked: boolean; vehicle: VehicleProfile; floor: string; zone: string }> = ({
  parked, vehicle, floor, zone,
}) => {
  const paint = [floor, zone].filter(Boolean).join(' ').toUpperCase() || 'P';
  const size = Math.min(62, 230 / Math.max(3, paint.length));
  return (
    <svg
      className={`bays ${parked ? 'bays--parked' : ''}`}
      viewBox="0 -40 390 462"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={parked ? `${vehicle.name} is parked` : 'An empty parking bay'}
    >
      <defs>
        <pattern id="grit" width="90" height="90" patternUnits="userSpaceOnUse">
          {Array.from({ length: 46 }, (_, i) => (
            <circle key={i} cx={(i * 37.7) % 90} cy={(i * 53.3) % 90} r={0.5 + (i % 3) * 0.3} fill={i % 3 ? '#35403b' : '#1a211e'} />
          ))}
        </pattern>
        <radialGradient id="beam" gradientUnits="userSpaceOnUse" cx="0" cy="-34" r="165">
          <stop offset="0" stopColor="#fff3cc" stopOpacity="0.75" />
          <stop offset="0.4" stopColor="#fff3cc" stopOpacity="0.25" />
          <stop offset="1" stopColor="#fff3cc" stopOpacity="0" />
        </radialGradient>
        {/* A lamp above the middle bay, and the night around it */}
        <radialGradient id="lamp" gradientUnits="userSpaceOnUse" cx="195" cy="130" r="330">
          <stop offset="0" stopColor="#0d1411" stopOpacity="0" />
          <stop offset="0.35" stopColor="#0d1411" stopOpacity="0.18" />
          <stop offset="1" stopColor="#0d1411" stopOpacity="0.94" />
        </radialGradient>
        <radialGradient id="taken" gradientUnits="userSpaceOnUse" cx="195" cy="146" r="150">
          <stop offset="0" stopColor="#2be07f" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#2be07f" stopOpacity="0.4" />
          <stop offset="1" stopColor="#2be07f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-600" y="-300" width="1600" height="1000" fill="#333e39" />
      <rect x="-600" y="-300" width="1600" height="1000" fill="url(#grit)" />

      <g stroke="#f4f7f0" strokeWidth="5" strokeLinecap="butt">
        {[-341, -221, -101, 19, 135, 255, 371, 491, 611, 731].map((x) => <path key={x} d={`M${x} 56V234`} opacity="0.92" />)}
      </g>
      {/* Wheel stops */}
      <g fill="#8e9a94">
        {[-281, -161, -41, 77, 195, 313, 431, 551, 671].map((x) => <rect key={x} x={x - 32} y="62" width="64" height="8" rx="3" />)}
      </g>
      {/* The lane */}
      <path d="M-600 340H1000" stroke="#f4f7f0" strokeWidth="4" strokeDasharray="34 26" opacity="0.5" />

      <g transform="translate(77 146)"><CarTop icon="🚙" color="#6f7f78" /></g>
      <g transform="translate(313 150) rotate(180)"><CarTop icon="🚗" color="#aab6b0" /></g>
      <g transform="translate(-41 148)"><CarTop icon="🚐" color="#c9d1cc" /></g>
      <g transform="translate(431 148)"><CarTop icon="🚗" color="#4a5852" /></g>

      <rect x="-600" y="-300" width="1600" height="1000" fill="url(#lamp)" />

      {/* Green light under your car once it is parked */}
      <g className="bays__yours">
        <circle cx="195" cy="146" r="150" fill="url(#taken)" />
        <path d="M137 56V234M253 56V234" stroke="#8dffc4" strokeWidth="5" />
      </g>

      {/* Road lettering, stretched the way it is painted on a real road */}
      <text
        className="bays__paint"
        transform={parked ? 'translate(195 294) scale(1 1.35)' : 'translate(195 180) scale(1 1.35)'}
        textAnchor="middle"
        fontSize={parked ? size : 92}
        fill="#f4f7f0"
      >
        {parked ? paint : 'P'}
      </text>

      <g className="bays__car">
        <path className="bays__beam" d="M-21 -40L-62 -190H8L-7 -40ZM21 -40L62 -190H-8L7 -40Z" fill="url(#beam)" />
        <CarTop icon={vehicle.icon} color={vehicle.color} lights={!parked} />
      </g>
    </svg>
  );
};
