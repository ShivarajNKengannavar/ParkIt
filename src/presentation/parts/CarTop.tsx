import React from 'react';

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
  return (
    <g>
      <rect x={-w + 3} y={-h + 5} width={w * 2} height={h * 2} rx={r} fill="#000" opacity="0.28" />
      <path d={`M${-w - 3} ${nose + 3}h5v6h-5zM${w - 2} ${nose + 3}h5v6h-5z`} fill={color} />
      <rect x={-w} y={-h} width={w * 2} height={h * 2} rx={r} fill={color} />
      <rect x={-w} y={-h} width={w * 2} height={h * 2} rx={r} fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="1.5" />
      <path d={`M${-w + 7} ${-h + 5}L${-w + 10} ${nose - 5}M${w - 7} ${-h + 5}L${w - 10} ${nose - 5}`} stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />
      {/* Windows: front, back and sides */}
      <path d={`M${-w + 4} ${nose}Q0 ${nose - 11} ${w - 4} ${nose}L${w - 8} ${nose + 13}Q0 ${nose + 7} ${-w + 8} ${nose + 13}Z`} fill={GLASS} />
      <path d={`M${-w + 6} ${tail}Q0 ${tail + 5} ${w - 6} ${tail}L${w - 9} ${tail - 8}Q0 ${tail - 5} ${-w + 9} ${tail - 8}Z`} fill={GLASS} />
      <path d={`M${-w + 3} ${nose + 7}L${-w + 6} ${nose + 17}V${tail - 12}L${-w + 3} ${tail - 5}ZM${w - 3} ${nose + 7}L${w - 6} ${nose + 17}V${tail - 12}L${w - 3} ${tail - 5}Z`} fill={GLASS} />
      {suv && <path d={`M-13 ${nose + 17}V${tail - 11}M13 ${nose + 17}V${tail - 11}`} stroke="#000" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />}
      <path d={`M${-w + 5} ${-h + 3}h9M${w - 14} ${-h + 3}h9`} stroke={lights ? '#fff6d6' : '#dfe6e0'} strokeWidth="4" strokeLinecap="round" />
      <path d={`M${-w + 5} ${h - 2}h9M${w - 14} ${h - 2}h9`} stroke="#d8352a" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
};
