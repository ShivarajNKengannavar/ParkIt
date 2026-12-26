import React, { useState } from 'react';
import { Footprints } from 'lucide-react';
import { useParkContext } from '../../core/hooks/useParkContext';
import { DemoWalk } from '../../data/services/DemoWalk';

/** Only in the web demo: says that the GPS is pretend, and walks you away from the car and back. */
export const DemoBar: React.FC<{ onFind: () => void }> = ({ onFind }) => {
  const { state: { session, distanceToCarMetres: distance } } = useParkContext();
  const [walking, setWalking] = useState('');
  const parked = session.status === 'Parked';
  const away = (distance ?? 0) > 20;

  const walk = () => {
    setWalking(away ? 'Walking back' : 'Walking away');
    onFind();
    DemoWalk.go(away ? 14 : 4, () => setWalking(''));
  };

  return (
    <div className="demo">
      <p><b>Demo</b> {walking || (parked ? 'Pretend GPS' : 'Tap Park here')}</p>
      {parked && (
        <button type="button" onClick={walk} disabled={!!walking}>
          <Footprints size={18} aria-hidden="true" /> {away ? 'Walk back' : 'Walk away'}
        </button>
      )}
    </div>
  );
};
