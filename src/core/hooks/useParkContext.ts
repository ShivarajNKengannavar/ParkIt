import { useContext } from 'react';
import { ParkContext } from '../../presentation/context/ParkContext';

export function useParkContext() {
  const ctx = useContext(ParkContext);
  if (!ctx) throw new Error('useParkContext must be used within ParkProvider');
  return ctx;
}
