import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DEFAULT_VEHICLE } from '../../core/models/ParkState';
import { useParkContext } from '../../core/hooks/useParkContext';
import { formatClock, formatElapsed } from '../../core/utils/formatters';
import { CarTop } from '../parts/CarTop';

const day = (at: number) => {
  const d = new Date(at), today = new Date();
  const ago = Math.round((new Date(today.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  if (ago === 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
};

export const PastScreen: React.FC = () => {
  const { state: { history, vehicles }, dispatch } = useParkContext();
  const [open, setOpen] = useState<string | null>(null);
  const [sure, setSure] = useState(false);

  return (
    <div className="screen">
      <main className="sheet sheet--full">
        <h1>Past spots</h1>
        {history.length === 0 ? (
          <p className="lead">Nothing here yet. When you leave a spot, it is kept here in case you need it again.</p>
        ) : (
          <>
            <ul className="list">
              {history.map((h) => {
                const car = vehicles.find((v) => v.id === h.vehicleId) ?? DEFAULT_VEHICLE;
                const spot = [h.floor && `Level ${h.floor}`, h.zone && `Bay ${h.zone}`].filter(Boolean).join(', ');
                const isOpen = open === h.id;
                return (
                  <li key={h.id}>
                    <button type="button" className="item" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : h.id)}>
                      <svg className="item__bay" viewBox="-34 -56 68 112" aria-hidden="true"><CarTop icon={car.icon} color={car.color} /></svg>
                      <span className="item__text">
                        <b>{h.place || spot || 'Saved spot'}</b>
                        <span>{day(h.parkedAt)}, {formatClock(h.parkedAt)}</span>
                        <span>{h.clearedAt - h.parkedAt < 60000 ? 'Under a minute' : `Stayed ${formatElapsed(h.parkedAt, h.clearedAt)}`}</span>
                      </span>
                      <ChevronDown size={22} className={isOpen ? 'is-open' : ''} aria-hidden="true" />
                    </button>
                    {isOpen && (
                      <div className="item__more">
                        <p>{[car.name, h.place ? spot : ''].filter(Boolean).join(', ')}</p>
                        {h.note && <p>{h.note}</p>}
                        {h.photoPath && <figure className="photo"><img src={h.photoPath} alt="The spot" /></figure>}
                        <div className="row">
                          {h.coordinates ? (
                            <a className="link" target="_blank" rel="noopener noreferrer"
                              href={`https://www.google.com/maps/search/?api=1&query=${h.coordinates.lat},${h.coordinates.lon}`}>Open on a map</a>
                          ) : <span className="hint">No GPS was saved</span>}
                          <button type="button" className="link link--red" onClick={() => dispatch({ type: 'DELETE_HISTORY_ENTRY', payload: h.id })}>Delete</button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {sure ? (
              <div className="row row--even">
                <button type="button" className="button button--ink" onClick={() => { dispatch({ type: 'CLEAR_HISTORY' }); setSure(false); }}>Delete them all</button>
                <button type="button" className="button button--line" onClick={() => setSure(false)}>Keep them</button>
              </div>
            ) : (
              <button type="button" className="link link--red" onClick={() => setSure(true)}>Clear past spots</button>
            )}
          </>
        )}
      </main>
    </div>
  );
};
