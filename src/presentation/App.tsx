import React, { useEffect, useRef, useState } from 'react';
import { CarFront, CircleParking, History, Navigation, Play } from 'lucide-react';
import { useParkContext } from '../core/hooks/useParkContext';
import { Wordmark } from './brand/Logo';
import { introMode, IntroMode, LaunchFilm } from './launch/LaunchFilm';
import { DemoBar } from './parts/DemoBar';
import { isDemo } from '../data/services/DemoWalk';
import { CarsScreen } from './screens/CarsScreen';
import { FindScreen } from './screens/FindScreen';
import { ParkScreen } from './screens/ParkScreen';
import { PastScreen } from './screens/PastScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';

type Tab = 'park' | 'find' | 'past' | 'cars';
const TABS: { id: Tab; label: string; Icon: typeof Navigation }[] = [
  { id: 'park', label: 'Park', Icon: CircleParking },
  { id: 'find', label: 'Find', Icon: Navigation },
  { id: 'past', label: 'Past', Icon: History },
  { id: 'cars', label: 'Cars', Icon: CarFront },
];

export const App: React.FC = () => {
  const { state, handlePark } = useParkContext();
  const { locationPermission, isOnline } = state;
  const [film, setFilm] = useState<IntroMode>(introMode);
  const [skipped, setSkipped] = useState(false);
  const [tab, setTab] = useState<Tab>('park');

  const open = (next: Tab) => { setTab(next); window.scrollTo(0, 0); };

  // Shortcuts on the app icon open with ?action=park or ?action=navigate
  const shortcut = useRef(new URLSearchParams(window.location.search).get('action'));
  useEffect(() => {
    if (locationPermission !== 'granted' || !shortcut.current) return;
    if (shortcut.current === 'park') handlePark();
    if (shortcut.current === 'navigate') setTab('find');
    shortcut.current = null;
    window.history.replaceState(null, '', window.location.pathname);
  }, [locationPermission, handlePark]);

  const ready = locationPermission === 'granted' || skipped;

  return (
    <div className={`app ${isDemo ? 'app--demo' : ''}`}>
      {ready ? (
        <>
          <header className={`top top--${tab}`}>
            <button type="button" className="top__play" onClick={() => setFilm('full')} aria-label="Play the opening">
              <Wordmark className="top__logo" />
              <i aria-hidden="true"><Play size={13} fill="currentColor" /></i>
            </button>
            {!isOnline && <span className="top__offline">Offline</span>}
          </header>
          {tab === 'park' && <ParkScreen onFind={() => open('find')} onCars={() => open('cars')} />}
          {tab === 'find' && <FindScreen onPark={() => open('park')} />}
          {tab === 'past' && <PastScreen />}
          {tab === 'cars' && <CarsScreen onReplay={() => setFilm('full')} />}
          {isDemo && <DemoBar onFind={() => open('find')} />}
          <nav className="tabs" aria-label="Main" style={{ '--at': TABS.findIndex((t) => t.id === tab) } as React.CSSProperties}>
            {TABS.map(({ id, label, Icon }) => (
              <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => open(id)}>
                <Icon size={24} aria-hidden="true" />{label}
              </button>
            ))}
          </nav>
        </>
      ) : locationPermission !== 'unknown' && <WelcomeScreen onSkip={() => setSkipped(true)} />}
      {film !== 'off' && <LaunchFilm mode={film} onDone={() => setFilm('off')} />}
    </div>
  );
};
