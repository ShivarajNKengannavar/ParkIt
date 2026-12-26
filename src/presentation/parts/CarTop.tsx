import React, { useId } from 'react';

/** The shapes you can pick. A saved car keeps its emoji, which decides its shape. */
export const KINDS = [
  { icon: '🚗', label: 'Car' },
  { icon: '🚙', label: 'SUV' },
  { icon: '🚐', label: 'Van' },
  { icon: '🏍️', label: 'Bike' },
];
const SAME: Record<string, string> = { '🛻': '🚙', '🚌': '🚐', '🛵': '🏍️' };
export const kindOf = (icon: string) => {
  const found = SAME[icon] ?? icon;
  return KINDS.some((k) => k.icon === found) ? found : '🚗';
};

const GLASS = '#16201c';

/** A vehicle seen from above, facing up, centred on 0,0. A car is about 46 x 90. */
export const CarTop: React.FC<{ icon: string; color: string; lights?: boolean }> = ({ icon, color, lights }) => {
  const kind = kindOf(icon);
  const id = useId();
  if (kind === '🏍️') {
    return (
      <g>
        <rect x="-5" y="-40" width="10" height="26" rx="5" fill={GLASS} />
        <rect x="-6" y="14" width="12" height="28" rx="6" fill={GLASS} />
        <path d="M-7 -20Q0 -30 7 -20L9 4Q0 12 -9 4Z" fill={color} />
        <rect x="-6" y="4" width="12" height="24" rx="6" fill="#39443f" />
        <path d="M-19 -17Q-8 -25 0 -24Q8 -25 19 -17" fill="none" stroke="#a9b5af" strokeWidth="4" strokeLinecap="round" />
        {lights && <circle cy="-30" r="4" fill="#fff6d6" />}
      </g>
    );
  }
  const van = kind === '🚐', suv = kind === '🚙';
  const w = van ? 25 : suv ? 24.5 : 23, h = van ? 52 : suv ? 47 : 45, r = van ? 9 : suv ? 11 : 15;
  const nose = van ? -34 : suv ? -20 : -17;
  const tail = van ? 44 : suv ? 38 : 30;
  const shape = { x: -w, y: -h, width: w * 2, height: h * 2, rx: r };
  return (
    <g>
      <defs>
        {/* Light falls from the left */}
        <linearGradient id={`${id}s`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.34" /><stop offset="0.14" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.05" /><stop offset="0.78" stopColor="#000" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b7168" /><stop offset="0.45" stopColor={GLASS} /><stop offset="1" stopColor="#0b110f" />
        </linearGradient>
      </defs>
      <rect {...shape} fill="#000" opacity="0.22" transform="translate(4 6) scale(1.09 1.05)" />
      <rect {...shape} fill="#000" opacity="0.4" transform="translate(2 3)" />
      <path d={`M${-w - 3} ${nose + 3}h5v6h-5zM${w - 2} ${nose + 3}h5v6h-5z`} fill={color} />
      <rect {...shape} fill={color} />
      <rect {...shape} fill={`url(#${id}s)`} />
      <rect x={-w + 9} y={nose + 16} width={w * 2 - 18} height={tail - nose - 28} rx="5" fill="#fff" opacity="0.13" />
      <path d={`M${-w + 7} ${-h + 5}L${-w + 10} ${nose - 5}M${w - 7} ${-h + 5}L${w - 10} ${nose - 5}`} stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />
      {/* Windows: front, back and sides */}
      <path d={`M${-w + 4} ${nose}Q0 ${nose - 11} ${w - 4} ${nose}L${w - 8} ${nose + 13}Q0 ${nose + 7} ${-w + 8} ${nose + 13}Z`} fill={`url(#${id}g)`} />
      <path d={`M${-w + 6} ${tail}Q0 ${tail + 5} ${w - 6} ${tail}L${w - 9} ${tail - 8}Q0 ${tail - 5} ${-w + 9} ${tail - 8}Z`} fill={`url(#${id}g)`} />
      <path d={`M${-w + 3} ${nose + 7}L${-w + 6} ${nose + 17}V${tail - 12}L${-w + 3} ${tail - 5}ZM${w - 3} ${nose + 7}L${w - 6} ${nose + 17}V${tail - 12}L${w - 3} ${tail - 5}Z`} fill={`url(#${id}g)`} />
      {suv && <path d={`M-13 ${nose + 17}V${tail - 11}M13 ${nose + 17}V${tail - 11}`} stroke="#000" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />}
      <path d={`M${-w + 5} ${-h + 3}h9M${w - 14} ${-h + 3}h9`} stroke={lights ? '#fff6d6' : '#dfe6e0'} strokeWidth="4" strokeLinecap="round" />
      <path d={`M${-w + 5} ${h - 2}h9M${w - 14} ${h - 2}h9`} stroke="#d8352a" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
};
