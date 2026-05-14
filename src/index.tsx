import React from 'react';
import ReactDOM from 'react-dom/client';
import './presentation/styles/globals.css';
import { ParkProvider } from './presentation/context/ParkContext';
import { MainDashboard } from './presentation/components/MainDashboard/MainDashboard';

// Read ?action= param from PWA shortcut
const urlParams = new URLSearchParams(window.location.search);
const startAction = urlParams.get('action'); // 'park' | 'navigate' | null
if (startAction) sessionStorage.setItem('parkit_start_action', startAction);

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <ParkProvider>
      <MainDashboard />
    </ParkProvider>
  </React.StrictMode>
);
