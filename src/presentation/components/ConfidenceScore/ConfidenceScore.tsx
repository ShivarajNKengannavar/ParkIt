import React from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { Info } from 'lucide-react';
import './ConfidenceScore.css';

export const ConfidenceScore: React.FC = () => {
  const { state } = useParkContext();
  const accuracy = state.userCurrentCoords?.accuracy;

  if (!accuracy) return null;

  let level: 'good' | 'fair' | 'poor' = 'poor';
  let color = 'var(--accent-red)';
  let bars = 1;
  let tip = 'Waiting for better signal...';

  if (accuracy < 15) {
    level = 'good';
    color = 'var(--accent-cyan)';
    bars = 3;
    tip = 'Perfect! GPS is rock solid.';
  } else if (accuracy < 35) {
    level = 'fair';
    color = 'var(--accent-teal)'; // Brand Lime Light
    bars = 2;
    tip = 'Good enough, but could be better.';
  }

  return (
    <div className="confidence" style={{ '--conf-color': color } as any}>
      <div className="confidence__main">
        <div className="confidence__signal">
          {[1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`confidence__bar ${i <= bars ? 'active' : ''}`} 
              style={{ height: `${6 + i * 4}px` }}
            />
          ))}
        </div>
        <div className="confidence__text">
          <span className="confidence__label">GPS Accuracy: {Math.round(accuracy)}m</span>
          <span className="confidence__status">{level.toUpperCase()}</span>
        </div>
      </div>
      <div className="confidence__tip">
        <Info size={12} />
        <span>{tip}</span>
      </div>
    </div>
  );
};
