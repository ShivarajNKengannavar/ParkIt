import React, { useId } from 'react';
import { BAY, CAR_BODY, CAR_GLASS, LETTERS, MARK } from './mark';

/** The P with the car in it. The hole and the car's windows are really cut out, so it works on any colour. */
const MarkShape: React.FC = () => {
  const id = useId();
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="110" height="130">
        <path d={MARK} fill="#fff" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
        <circle cx={BAY.x} cy={BAY.y} r={BAY.r} fill="#000" />
        <g transform={`translate(${BAY.x} ${BAY.y})`}>
          <path d={CAR_BODY} fill="#fff" />
          <path d={CAR_GLASS} fill="#000" />
        </g>
      </mask>
      <rect width="110" height="130" fill="currentColor" mask={`url(#${id})`} />
    </>
  );
};

/** The whole name. The mark is the P. */
export const Wordmark: React.FC<{ className?: string }> = ({ className }) => {
  let x = 90;
  return (
    <svg className={className} viewBox="0 -102 416 128" role="img" aria-label="ParkIt">
      <g className="mark" transform="translate(-13 -104) scale(1.09)"><MarkShape /></g>
      <g fill="currentColor">
        {LETTERS.map((l) => {
          const at = x;
          x += l.w;
          return <path key={l.ch} d={l.d} transform={`translate(${at} 0)`} />;
        })}
      </g>
    </svg>
  );
};
