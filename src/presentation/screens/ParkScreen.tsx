import React, { useEffect, useState } from 'react';
import { Navigation } from 'lucide-react';
import { DEFAULT_VEHICLE } from '../../core/models/ParkState';
import { useParkContext } from '../../core/hooks/useParkContext';
import { formatClock, formatElapsed } from '../../core/utils/formatters';
import { BayScene } from '../parts/BayScene';
import { Details } from '../parts/Details';
import { Meter } from '../parts/Meter';
import { Nudge } from '../parts/Nudge';

interface Props { onFind: () => void; onCars: () => void; }

export const ParkScreen: React.FC<Props> = ({ onFind, onCars }) => {
  const { state, handlePark, handleClear } = useParkContext();
  const { session, vehicles, activeVehicleId, isSaving, userCurrentCoords } = state;
  const parked = session.status === 'Parked';
  const wanted = parked ? session.vehicleId : activeVehicleId;
  const vehicle = vehicles.find((v) => v.id === wanted) ?? vehicles[0] ?? DEFAULT_VEHICLE;
  const [, tick] = useState(0);
  const [sure, setSure] = useState(false);

  useEffect(() => {
    setSure(false);
    if (!parked) return;
    const id = window.setInterval(() => tick((n) => n + 1), 15000);
    return () => window.clearInterval(id);
  }, [parked]);

  const accuracy = userCurrentCoords?.accuracy;
  const signal = !accuracy ? 'Looking for GPS. You can still park.'
    : accuracy < 25 ? `GPS is good, to about ${Math.round(accuracy)} m`
    : `GPS is weak here, to about ${Math.round(accuracy)} m`;
  const since = session.parkedAt ?? 0;

  return (
    <div className="screen screen--park">
      <BayScene parked={parked} vehicle={vehicle} floor={session.floor} zone={session.zone} />
      <div className="kerb" aria-hidden="true" />
      <main className="sheet">
        {!parked ? (
          <>
            <Nudge />
            <h1>Parking here?</h1>
            <p className="lead">One tap saves this spot, even with no internet.</p>
            <button type="button" className="button button--main" onClick={handlePark} disabled={isSaving}>
              {isSaving ? 'Saving your spot' : 'Park here'}
            </button>
            <div className="row">
              <p className="hint">{signal}</p>
              <button type="button" className="link" onClick={onCars}>{vehicle.name}</button>
            </div>
          </>
        ) : (
          <>
            <div aria-live="polite">
              <h1>{session.place || 'Your car is parked'}</h1>
              <p className="lead">
                Since {formatClock(since)}{Date.now() - since >= 60000 && `, ${formatElapsed(since)}`}
              </p>
            </div>
            {!session.coordinates && (
              <p className="notice">There was no GPS here, so write down the level and bay below.</p>
            )}
            <button type="button" className="button button--main" onClick={onFind}>
              <Navigation size={22} fill="currentColor" /> Find my car
            </button>
            {sure ? (
              <div className="row row--even">
                <button type="button" className="button button--ink" onClick={handleClear}>Yes, I'm leaving</button>
                <button type="button" className="button button--line" onClick={() => setSure(false)}>Not yet</button>
              </div>
            ) : (
              <button type="button" className="button button--line" onClick={() => setSure(true)}>I'm back at my car</button>
            )}
            <Details />
            <Meter />
          </>
        )}
      </main>
    </div>
  );
};
