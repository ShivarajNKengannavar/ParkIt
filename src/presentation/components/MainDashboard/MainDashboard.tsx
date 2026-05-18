import React, { useState } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { StatusBar } from '../StatusBar/StatusBar';
import { OfflineHint } from '../OfflineHint/OfflineHint';
import { ParkButton } from '../ParkButton/ParkButton';
import { CoordinateDisplay } from '../CoordinateDisplay/CoordinateDisplay';
import { PhotoCapture } from '../PhotoCapture/PhotoCapture';
import { MapView } from '../MapView/MapView';
import { ParkingTimer } from '../ParkingTimer/ParkingTimer';
import { GeofenceAlert } from '../GeofenceAlert/GeofenceAlert';
import { ShareLocation } from '../ShareLocation/ShareLocation';
import { ARPointer } from '../ARPointer/ARPointer';
import { ParkingHistory } from '../ParkingHistory/ParkingHistory';
import { VehicleProfiles } from '../VehicleProfiles/VehicleProfiles';
import { BottomNav, AppScreen } from '../BottomNav/BottomNav';
import { SmartReParkBanner } from '../SmartReParkBanner/SmartReParkBanner';
import { ExpiryTimer } from '../ExpiryTimer/ExpiryTimer';
import { ConfidenceScore } from '../ConfidenceScore/ConfidenceScore';
import { LowBatteryGuard } from '../LowBatteryGuard/LowBatteryGuard';
import { NearbyLandmark } from '../NearbyLandmark/NearbyLandmark';
import { LiveDistanceBar } from '../LiveDistanceBar/LiveDistanceBar';
import { ParkingReceiptShare } from '../ParkingReceiptShare/ParkingReceiptShare';
import './MainDashboard.css';
import { useEffect } from 'react';

export const MainDashboard: React.FC = () => {
  const { state, dispatch, handlePark } = useParkContext();
  const { session } = state;
  const isParked = session.status === 'Parked';
  const [screen, setScreen] = useState<AppScreen>('home');

  useEffect(() => {
    const action = sessionStorage.getItem('parkit_start_action');
    if (action === 'navigate') setScreen('navigate');
    if (action === 'park') handlePark();
    sessionStorage.removeItem('parkit_start_action');
  }, [handlePark]);

  return (
    <div className="dashboard">
      <div className="dashboard__blob" />
      <div className="dashboard__blob dashboard__blob--2" />

      <StatusBar />
      <OfflineHint />
      <SmartReParkBanner />
      <LowBatteryGuard />

      {/* ── HOME screen ───────────────────────────── */}
      {screen === 'home' && (
        <>
          <div className="dashboard__hero animate-in">
            <div className="dashboard__brand">
              <div className="dashboard__logo-wrap">
                <img src="/ParkIt-Logo.png" alt="ParkIt Logo" className="dashboard__logo" />
              </div>
              <div className="dashboard__motto">
                <span className="motto-line" />
                <span className="motto-text">Park. Find. Go.</span>
                <span className="motto-line" />
              </div>
            </div>
            <h1 className="dashboard__heading">
              {isParked
                ? <>Car is <span className="dashboard__heading--accent">parked</span></>
                : <>Find your <span className="dashboard__heading--accent">spot</span></>}
            </h1>
            <p className="dashboard__subheading">
              {isParked ? "Location saved — you're good to go" : 'Save your parking location instantly'}
            </p>
          </div>

          <main className="dashboard__content">
            <section className="dashboard__section dashboard__section--interactive">
              <div className="tactical-hud animate-in">
                <div className="tactical-hud__item">
                  <span className="tactical-hud__label">LAT</span>
                  <span className="tactical-hud__value">{session.coordinates ? session.coordinates.lat.toFixed(5) : 'STANDBY'}</span>
                </div>
                <div className="tactical-hud__item">
                  <span className="tactical-hud__label">LON</span>
                  <span className="tactical-hud__value">{session.coordinates ? session.coordinates.lon.toFixed(5) : 'STANDBY'}</span>
                </div>
                <div className="tactical-hud__item">
                  <span className="tactical-hud__label">GNSS</span>
                  <span className="tactical-hud__value tactical-hud__value--live">{session.coordinates ? 'ACQUIRED' : 'SEARCHING'}</span>
                </div>
              </div>
              <ParkButton />
            </section>

            {/* Pre-park details */}
            {!isParked && (
              <section className="dashboard__section animate-in" style={{ animationDelay: '0.2s' }}>
                <div className="setup-terminal glass">
                  <div className="setup-terminal__header">
                    <div className="setup-terminal__title">
                      <span className="setup-terminal__icon">📍</span>
                      Session Setup
                    </div>
                    <div className="setup-terminal__status">Awaiting Input</div>
                  </div>

                  <div className="setup-terminal__body">
                    <div className="setup-terminal__row">
                      <div className="setup-terminal__field">
                        <label>Level / Floor</label>
                        <div className="setup-terminal__input-wrap">
                          <input
                            placeholder="e.g. B2"
                            value={session.floor}
                            onChange={(e) => dispatch({ type: 'SET_FLOOR', payload: e.target.value })}
                            maxLength={6}
                          />
                        </div>
                      </div>
                      <div className="setup-terminal__field">
                        <label>Zone / Bay</label>
                        <div className="setup-terminal__input-wrap">
                          <input
                            placeholder="e.g. A14"
                            value={session.zone}
                            onChange={(e) => dispatch({ type: 'SET_ZONE', payload: e.target.value })}
                            maxLength={10}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="setup-terminal__field">
                      <label>Identification Note</label>
                      <div className="setup-terminal__input-wrap">
                        <input
                          placeholder="Near elevator, blue pillar, etc."
                          value={session.note}
                          onChange={(e) => dispatch({ type: 'SET_NOTE', payload: e.target.value })}
                          maxLength={80}
                        />
                      </div>
                    </div>

                    <div className="setup-terminal__integrations">
                      <CoordinateDisplay />
                      <ConfidenceScore />
                      <PhotoCapture />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Post-park quick tools */}
            {isParked && (
              <section className="dashboard__section">
                <ParkingTimer />
                <NearbyLandmark />
                <ExpiryTimer />
                <CoordinateDisplay />
                <PhotoCapture />

                {/* Location Registry Console */}
                <div className="registry-console glass animate-in" style={{ animationDelay: '0.3s' }}>
                  <div className="registry-console__header">
                    <div className="registry-console__title">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="var(--accent-cyan)" strokeWidth="2" />
                        <circle cx="12" cy="10" r="3" stroke="var(--accent-cyan)" strokeWidth="2" />
                      </svg>
                      Location Registry
                    </div>
                    <div className="registry-console__sync">
                      <span className="sync-dot" />
                      Telemetry Logged
                    </div>
                  </div>

                  <div className="registry-console__body">
                    <div className="registry-console__row">
                      <div className="registry-console__field">
                        <label>Level / Floor</label>
                        <input
                          placeholder="e.g. B2"
                          value={session.floor}
                          onChange={(e) => dispatch({ type: 'SET_FLOOR', payload: e.target.value })}
                          maxLength={6}
                        />
                      </div>
                      <div className="registry-console__field">
                        <label>Zone / Bay</label>
                        <input
                          placeholder="e.g. A14"
                          value={session.zone}
                          onChange={(e) => dispatch({ type: 'SET_ZONE', payload: e.target.value })}
                          maxLength={10}
                        />
                      </div>
                    </div>

                    <div className="registry-console__field">
                      <label>Identification Note</label>
                      <input
                        placeholder="Update landmark or pillar details…"
                        value={session.note}
                        onChange={(e) => dispatch({ type: 'SET_NOTE', payload: e.target.value })}
                        maxLength={80}
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}
          </main>
        </>
      )}

      {/* ── NAVIGATE screen ───────────────────────── */}
      {screen === 'navigate' && (
        <>
          <div className="dashboard__hero animate-in">
            <h1 className="dashboard__heading">
              <span className="dashboard__heading--accent">Navigate</span> back
            </h1>
            <p className="dashboard__subheading">GPS, compass & geofence tools</p>
          </div>
          <main className="dashboard__content">
            <LiveDistanceBar />
            <section className="dashboard__section">
              {!isParked && (
                <div className="dashboard__empty-hint glass">
                  <span>📍</span>
                  <span>Park your car first to use navigation features.</span>
                </div>
              )}
              <CoordinateDisplay />
              <MapView />
              <GeofenceAlert />
              <ARPointer />
              <ShareLocation />
              <ParkingReceiptShare />
            </section>
          </main>
        </>
      )}

      {screen === 'history' && (
        <div className="screen-container fade-in">
          <div className="screen-header">
            <h1 className="screen-title">
              Audit <span className="screen-title--accent">Log</span>
            </h1>
            <p className="screen-subtitle">Historical session tracking (Last 20)</p>
          </div>
          <main className="screen-content">
            <ParkingHistory />
          </main>
        </div>
      )}

      {screen === 'vehicles' && (
        <div className="screen-container fade-in">
          <div className="screen-header">
            <h1 className="screen-title">
              Fleet <span className="screen-title--accent">Registry</span>
            </h1>
            <p className="screen-subtitle">Manage high-value automotive assets</p>
          </div>
          <main className="screen-content">
            <VehicleProfiles />
          </main>
        </div>
      )}

      <div className="dashboard__nav-spacer" />
      <BottomNav active={screen} onChange={setScreen} />
    </div>
  );
};
