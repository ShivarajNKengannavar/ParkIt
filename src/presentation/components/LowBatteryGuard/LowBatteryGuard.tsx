import React, { useEffect, useState } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import { Battery, AlertTriangle } from 'lucide-react';
import { NotificationService } from '../../../core/utils/notifications';
import './LowBatteryGuard.css';

export const LowBatteryGuard: React.FC = () => {
  const { state, handlePark } = useParkContext();
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (!('getBattery' in navigator)) return;

    (navigator as any).getBattery().then((battery: any) => {
      const updateBattery = () => {
        const level = battery.level * 100;
        setBatteryLevel(level);

        if (level < 20 && !triggered && state.session.status !== 'Parked') {
          setTriggered(true);
          NotificationService.fire(
            '🪫 Low Battery Auto-Save',
            'Battery is below 20%. Saving your current location just in case!'
          );
          handlePark();
        }
      };

      updateBattery();
      battery.addEventListener('levelchange', updateBattery);
      return () => battery.removeEventListener('levelchange', updateBattery);
    });
  }, [triggered, state.session.status, handlePark]);

  if (batteryLevel === null || batteryLevel >= 20 || state.session.status === 'Parked') return null;

  return (
    <div className="battery-guard">
      <div className="battery-guard__icon">
        <Battery size={18} />
      </div>
      <div className="battery-guard__text">
        <span>Low Battery ({Math.round(batteryLevel)}%)</span>
        <p>Auto-save enabled to protect your session.</p>
      </div>
      <AlertTriangle size={16} className="battery-guard__alert" />
    </div>
  );
};
