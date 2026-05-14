import React, { useState } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { VehicleProfile } from '../../../core/models/ParkState';
import { generateId } from '../../../core/utils/idGen';
import './VehicleProfiles.css';

const ICONS = ['🚗','🚙','🚕','🏎️','🚐','🛻','🚌','🏍️','🛵','🚓'];
const COLORS = ['#32FD00','#29D700','#7c4dff','#ffab00','#ff3d71','#f06292','#4fc3f7','#aed581'];

const BLANK: Omit<VehicleProfile, 'id'> = { name: '', plate: '', color: '#32FD00', icon: '🚗' };

export const VehicleProfiles: React.FC = () => {
  const { state, dispatch } = useParkContext();
  const { vehicles, activeVehicleId } = state;
  const [editing, setEditing] = useState<VehicleProfile | null>(null);
  const [isNew, setIsNew] = useState(false);

  const openNew = () => { setEditing({ id: generateId(), ...BLANK }); setIsNew(true); };
  const openEdit = (v: VehicleProfile) => { setEditing({ ...v }); setIsNew(false); };
  const close = () => { setEditing(null); setIsNew(false); };

  const save = () => {
    if (!editing || !editing.name.trim()) return;
    dispatch({ type: isNew ? 'ADD_VEHICLE' : 'UPDATE_VEHICLE', payload: editing });
    close();
  };

  const del = (id: string) => {
    if (vehicles.length === 1) return;
    dispatch({ type: 'DELETE_VEHICLE', payload: id });
  };

  return (
    <div className="vprofile fade-in">
      <div className="vprofile__mgmt-bar">
        <div className="vprofile__mgmt-label">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          </svg>
          Active Assets
        </div>
        <button className="vprofile__add-btn" onClick={openNew}>
          Register New
        </button>
      </div>

      <div className="vprofile__list">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className={`vprofile__asset glass ${activeVehicleId === v.id ? 'vprofile__asset--primary' : ''}`}
            onClick={() => dispatch({ type: 'SET_ACTIVE_VEHICLE', payload: v.id })}
          >
            <div className="vprofile__asset-core">
              <div className="vprofile__asset-icon-wrap" style={{ '--v-color': v.color } as any}>
                <span className="vprofile__asset-emoji">{v.icon}</span>
                <div className="vprofile__asset-ring" />
              </div>
              
              <div className="vprofile__asset-details">
                <span className="vprofile__asset-name">{v.name}</span>
                <span className="vprofile__asset-plate">{v.plate || 'No Registry Plate'}</span>
              </div>
            </div>

            <div className="vprofile__asset-meta" onClick={(e) => e.stopPropagation()}>
              {activeVehicleId === v.id ? (
                <div className="vprofile__status-badge">
                  <span className="pulse-dot" />
                  Primary Asset
                </div>
              ) : (
                <button className="vprofile__manage-btn" onClick={() => openEdit(v)}>
                  Configure
                </button>
              )}
              {vehicles.length > 1 && (
                <button className="vprofile__purge-btn" onClick={() => del(v.id)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Ultra-Premium Configuration Terminal */}
      {editing && (
        <div className="vprofile__terminal-overlay fade-in" onClick={close}>
          <div className="vprofile__terminal glass" onClick={(e) => e.stopPropagation()}>
            <div className="vprofile__terminal-header">
              <div className="vprofile__terminal-id">ASSET_CONFIG_v3.2</div>
              <h3 className="vprofile__terminal-title">
                {isNew ? 'New Asset Registration' : 'Registry Modification'}
              </h3>
              <div className="vprofile__terminal-divider" />
            </div>

            <div className="vprofile__terminal-body">
              {/* Section 01: Icon */}
              <div className="vprofile__terminal-section">
                <div className="vprofile__section-head">
                  <span className="vprofile__section-num">01</span>
                  <label>Tactile Identifier</label>
                </div>
                <div className="vprofile__icon-grid">
                  {ICONS.map((ic) => (
                    <button
                      key={ic}
                      className={`vprofile__icon-cell ${editing.icon === ic ? 'vprofile__icon-cell--active' : ''}`}
                      onClick={() => setEditing({ ...editing, icon: ic })}
                    >
                      <span className="emoji">{ic}</span>
                      <div className="cell-glow" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Section 02: Color */}
              <div className="vprofile__terminal-section">
                <div className="vprofile__section-head">
                  <span className="vprofile__section-num">02</span>
                  <label>Chassis Signature</label>
                </div>
                <div className="vprofile__color-grid">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      className={`vprofile__color-cell ${editing.color === c ? 'vprofile__color-cell--active' : ''}`}
                      style={{ '--c-accent': c } as any}
                      onClick={() => setEditing({ ...editing, color: c })}
                    >
                      <div className="color-bar" style={{ background: c }} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Section 03: Details */}
              <div className="vprofile__terminal-section">
                <div className="vprofile__section-head">
                  <span className="vprofile__section-num">03</span>
                  <label>Registry Metadata</label>
                </div>
                <div className="vprofile__input-stack">
                  <div className="vprofile__field-wrap">
                    <span className="field-label">Brand / Model</span>
                    <input 
                      placeholder="e.g. Porsche GT3" 
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value })} 
                      maxLength={24} 
                    />
                  </div>
                  <div className="vprofile__field-wrap">
                    <span className="field-label">Registry Number</span>
                    <input 
                      placeholder="e.g. KA-01-AA-1234" 
                      value={editing.plate}
                      onChange={(e) => setEditing({ ...editing, plate: e.target.value })} 
                      maxLength={14} 
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="vprofile__terminal-footer">
              <button className="vprofile__btn-abort" onClick={close}>
                Abort
              </button>
              <button className="vprofile__btn-deploy" onClick={save} disabled={!editing.name.trim()}>
                <span className="btn-label">Deploy Asset</span>
                <span className="btn-status">Ready</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
