import React from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import './OfflineHint.css';

export const OfflineHint: React.FC = () => {
  const { state } = useParkContext();

  if (state.isOnline) return null;

  return (
    <div className="offline-hint animate-in">
      <div className="offline-hint__icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0119 12.55M5 12.55a10.94 10.94 0 015.17-2.39M10.71 5.05A16 16 0 0122.56 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11a6 6 0 016.95 0M12 20h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <div className="offline-hint__content">
        <span className="offline-hint__title">You're offline</span>
        <span className="offline-hint__subtitle">Saved data is available locally</span>
      </div>
    </div>
  );
};
