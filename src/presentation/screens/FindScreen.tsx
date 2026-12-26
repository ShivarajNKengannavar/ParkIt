import React, { useRef } from 'react';
import { useParkContext } from '../../core/hooks/useParkContext';
import { bearing } from '../../core/utils/geoMath';
import { formatDistance, formatWalk } from '../../core/utils/formatters';
import { NotificationService } from '../../core/utils/notifications';
import { NEAR } from '../context/ParkContext';
import { useHeading } from '../parts/useHeading';
import { CarMap } from '../parts/CarMap';
import { ShareSpot } from '../parts/ShareSpot';

/** Closer than this, GPS cannot point any better. Time to look around. */
const HERE = 12;

/** Phones only know height roughly, so say nothing until it is clearly another floor. */
const OTHER_LEVEL = 5;

/** Which way to turn, in words, for when you are not looking at the arrow. */
function words(turn: number): string {
  const t = ((turn % 360) + 540) % 360 - 180;
  if (Math.abs(t) < 20) return 'Straight ahead';
  if (Math.abs(t) > 150) return 'Turn around';
  return `${Math.abs(t) < 60 ? 'Slightly' : 'Turn'} ${t > 0 ? 'right' : 'left'}`;
}

export const FindScreen: React.FC<{ onPark: () => void }> = ({ onPark }) => {
  const { state, dispatch } = useParkContext();
  const { session, userCurrentCoords: you, distanceToCarMetres: distance, geofenceActive } = state;
  const { heading, turnOn } = useHeading();
  const shown = useRef(0);
  const car = session.coordinates;

  if (session.status !== 'Parked') {
    return (
      <div className="screen sign">
        <main className="sign__empty">
          <h1>No car parked yet</h1>
          <p className="lead">Save your spot first. Then this screen points the way back.</p>
          <button type="button" className="button button--ink" onClick={onPark}>Go to Park</button>
        </main>
      </div>
    );
  }

  const spot = [session.floor && `Level ${session.floor}`, session.zone && `Bay ${session.zone}`].filter(Boolean).join(', ');
  const here = distance !== null && distance <= HERE;
  const drop = you?.altitude != null && car?.altitude != null ? you.altitude - car.altitude : 0;
  const level = Math.abs(drop) < OTHER_LEVEL ? '' : drop > 0 ? 'The car is on a lower level' : 'The car is on a higher level';
  let turn = 0;
  if (car && you) {
    turn = bearing(you.lat, you.lon, car.lat, car.lon) - (heading ?? 0);
    // Go the short way round instead of spinning past north
    shown.current += (((turn - shown.current) % 360) + 540) % 360 - 180;
  }

  const alertMe = async () => {
    if (!geofenceActive) await NotificationService.requestPermission();
    dispatch({ type: 'SET_GEOFENCE', payload: !geofenceActive });
  };

  return (
    <div className="screen screen--find">
      <header className="sign">
        {car ? (
          <>
            <div className={`arrow ${here ? 'arrow--here' : ''} ${distance === null ? 'arrow--waiting' : ''}`} aria-hidden="true">
              <svg viewBox="0 0 100 100" style={{ transform: `rotate(${shown.current}deg)` }}>
                <defs>
                  <linearGradient id="arrow-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d3a26" /><stop offset="1" stopColor="#04110b" /></linearGradient>
                  <linearGradient id="arrow-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d5f41" /><stop offset="1" stopColor="#0c2f1f" /></linearGradient>
                </defs>
                <path d="M50 3 92 94 50 75Z" fill="url(#arrow-a)" /><path d="M50 3 8 94 50 75Z" fill="url(#arrow-b)" />
              </svg>
              <i />
            </div>
            <div className="sign__text">
              <h1>{distance === null ? 'Finding you' : here ? "You're here" : formatDistance(distance)}</h1>
              <p className="lead">
                {distance === null ? 'Waiting for GPS'
                  : here ? spot || 'Your car is a few steps away'
                  : heading !== null ? `${words(turn)}, ${formatWalk(distance)}`
                  : formatWalk(distance)}
              </p>
              {level && <p className="sign__level">{level}</p>}
              {!here && spot && <p className="plate">{spot}</p>}
              {!here && heading === null && distance !== null && (
                turnOn
                  ? <button type="button" className="link" onClick={turnOn}>Turn on the compass</button>
                  : <p className="hint">No compass here: up is north.</p>
              )}
            </div>
          </>
        ) : (
          <div className="sign__text sign__text--alone">
            <h1>{spot || 'No GPS spot saved'}</h1>
            <p className="lead">There was no signal when you parked{spot ? '' : '. Add the level and bay on the Park screen'}.</p>
          </div>
        )}
      </header>
      <main className="sheet">
        {(session.note || session.photoPath) && (
          <section className="block">
            {session.note && <p className="note">{session.note}</p>}
            {session.photoPath && <figure className="photo"><img src={session.photoPath} alt="Where the car is parked" /></figure>}
          </section>
        )}
        {car && <CarMap />}
        {car && (
          <button type="button" className="switch" role="switch" aria-checked={geofenceActive} onClick={alertMe}>
            <span><b>Tell me when I'm close</b>Within {NEAR} m, while ParkIt is open</span>
            <i aria-hidden="true" />
          </button>
        )}
        <ShareSpot />
      </main>
    </div>
  );
};
