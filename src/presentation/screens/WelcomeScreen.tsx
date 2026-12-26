import React from 'react';
import { Capacitor } from '@capacitor/core';
import { useParkContext } from '../../core/hooks/useParkContext';
import { Wordmark } from '../brand/Logo';

/** Asked once, before the phone's own question, so you know why. */
export const WelcomeScreen: React.FC<{ onSkip: () => void }> = ({ onSkip }) => {
  const { state: { locationPermission, isLocating, error }, requestLocation } = useParkContext();
  const denied = locationPermission === 'denied';
  return (
    <div className="screen sign welcome">
      <Wordmark className="welcome__logo" />
      <main>
        <h1>{denied ? 'Location is off' : 'Never lose your car again'}</h1>
        <p className="lead">
          {denied
            ? 'Without it ParkIt cannot point you back to your car. You can still save the level, bay and a photo.'
            : 'ParkIt saves where you park and points you back to it. For that it needs your location.'}
        </p>
        <button type="button" className="button button--ink" onClick={requestLocation} disabled={isLocating}>
          {isLocating ? 'Finding you' : denied ? 'Try again' : 'Allow location'}
        </button>
        <button type="button" className="button button--clear" onClick={onSkip}>Carry on without it</button>
        {Capacitor.getPlatform() === 'web' && <a className="link" href="?demo">Watch a demo walk instead</a>}
        <p className="hint">
          {denied && error ? error : 'Your spots are kept on this phone. With internet on, the position is sent to OpenStreetMap to look up the street name and map.'}
        </p>
      </main>
    </div>
  );
};
