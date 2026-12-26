import React, { useEffect, useRef, useState } from 'react';
import { Check, Pencil, Play, Plus } from 'lucide-react';
import { VehicleProfile } from '../../core/models/ParkState';
import { useParkContext } from '../../core/hooks/useParkContext';
import { generateId } from '../../core/utils/idGen';
import { introAlways, setIntroAlways } from '../launch/LaunchFilm';
import { CarTop, KINDS, kindOf } from '../parts/CarTop';

const COLORS = [
  ['#f4f7f0', 'White'], ['#aeb8b3', 'Silver'], ['#56625d', 'Grey'], ['#151b18', 'Black'],
  ['#c8322b', 'Red'], ['#2563b8', 'Blue'], ['#1f8a55', 'Green'], ['#e8b23a', 'Yellow'],
];

export const CarsScreen: React.FC<{ onReplay: () => void }> = ({ onReplay }) => {
  const { state: { vehicles, activeVehicleId }, dispatch } = useParkContext();
  const [editing, setEditing] = useState<VehicleProfile | null>(null);
  const [always, setAlways] = useState(introAlways);
  const dialog = useRef<HTMLDialogElement>(null);
  const isNew = !!editing && !vehicles.some((v) => v.id === editing.id);

  useEffect(() => {
    const el = dialog.current;
    if (editing && el && !el.open) el.showModal();
    if (!editing && el?.open) el.close();
  }, [editing]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const car = { ...editing, name: editing.name.trim() || 'My Car', plate: editing.plate.trim().toUpperCase() };
    dispatch({ type: isNew ? 'ADD_VEHICLE' : 'UPDATE_VEHICLE', payload: car });
    if (isNew) dispatch({ type: 'SET_ACTIVE_VEHICLE', payload: car.id });
    setEditing(null);
  };

  return (
    <div className="screen">
      <main className="sheet sheet--full">
        <h1>My cars</h1>
        <p className="lead">Pick the one you're driving.</p>
        <ul className="list">
          {vehicles.map((v) => {
            const chosen = v.id === activeVehicleId;
            return (
              <li key={v.id} className="car">
                <button type="button" className="item" aria-pressed={chosen} onClick={() => dispatch({ type: 'SET_ACTIVE_VEHICLE', payload: v.id })}>
                  <svg className={`item__bay ${chosen ? 'item__bay--on' : ''}`} viewBox="-34 -56 68 112" aria-hidden="true"><CarTop icon={v.icon} color={v.color} /></svg>
                  <span className="item__text">
                    <b>{v.name}</b>
                    {v.plate && <span className="plate">{v.plate}</span>}
                    {chosen && <span className="item__on"><Check size={16} strokeWidth={3} /> Driving this</span>}
                  </span>
                </button>
                <button type="button" className="icon" aria-label={`Change ${v.name}`} onClick={() => setEditing({ ...v, icon: kindOf(v.icon) })}><Pencil size={20} /></button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="button button--line"
          onClick={() => setEditing({ id: generateId(), name: '', plate: '', color: COLORS[0][0], icon: KINDS[0].icon })}>
          <Plus size={20} /> Add a car
        </button>
        <section className="block">
          <h2>The opening</h2>
          <button type="button" className="button button--line" onClick={onReplay}><Play size={18} fill="currentColor" /> Watch it now</button>
          <button type="button" className="switch" role="switch" aria-checked={always} onClick={() => { setIntroAlways(!always); setAlways(!always); }}>
            <span><b>Play it every time</b>The whole film whenever ParkIt starts</span>
            <i aria-hidden="true" />
          </button>
        </section>
      </main>

      <dialog ref={dialog} className="editor" onClose={() => setEditing(null)} onClick={(e) => e.target === dialog.current && setEditing(null)}>
        {editing && (
          <form onSubmit={save}>
            <div className="editor__bay">
              <svg viewBox="-60 -62 120 124" aria-hidden="true">
                <path d="M-46 -60V60M46 -60V60" stroke="#f4f7f0" strokeWidth="3" opacity="0.7" /><CarTop icon={editing.icon} color={editing.color} />
              </svg>
            </div>
            <div className="editor__form">
              <h2>{isNew ? 'Add a car' : 'Change this car'}</h2>
              <div className="choices" role="group" aria-label="Kind">
                {KINDS.map((k) => (
                  <button key={k.icon} type="button" aria-pressed={editing.icon === k.icon} onClick={() => setEditing({ ...editing, icon: k.icon })}>{k.label}</button>
                ))}
              </div>
              <div className="colors" role="group" aria-label="Colour">
                {COLORS.map(([c, label]) => (
                  <button key={c} type="button" aria-label={label} aria-pressed={editing.color === c} style={{ background: c }} onClick={() => setEditing({ ...editing, color: c })} />
                ))}
              </div>
              <label className="field"><span>Name</span>
                <input value={editing.name} maxLength={24} placeholder="My Car" onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
              <label className="field"><span>Number plate</span>
                <input value={editing.plate} maxLength={14} placeholder="KA 01 AB 1234" autoCapitalize="characters" onChange={(e) => setEditing({ ...editing, plate: e.target.value })} /></label>
              <div className="row row--even">
                <button type="submit" className="button button--main">Save</button>
                <button type="button" className="button button--line" onClick={() => setEditing(null)}>Cancel</button>
              </div>
              {!isNew && vehicles.length > 1 && (
                <button type="button" className="link link--red" onClick={() => { dispatch({ type: 'DELETE_VEHICLE', payload: editing.id }); setEditing(null); }}>Delete this car</button>
              )}
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
};
