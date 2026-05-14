import React from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import './StatusBar.css';

export const StatusBar: React.FC = () => {
  const { state } = useParkContext();
  const { isOnline, session } = state;

  return (
    <header className="status-bar">
      <div className="status-bar__brand">
        <div className="status-bar__logo">
          <img src="/favicon.png" alt="ParkIt Logo" className="status-bar__logo-img" />
        </div>
        <div className="status-bar__info">
          <span className="status-bar__title">ParkIt</span>
          <span className="status-bar__subtitle">Precision Registry</span>
        </div>
      </div>
      
      <div className="status-bar__system">
        <div className={`status-badge ${isOnline ? 'status-badge--live' : 'status-badge--offline'}`}>
          <span className="status-badge__dot" />
          {isOnline ? 'GNSS Live' : 'Offline'}
        </div>
      </div>
    </header>
  );
};
