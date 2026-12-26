import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/overpass';
import './presentation/styles/base.css';
import './presentation/styles/app.css';
import { ParkProvider } from './presentation/context/ParkContext';
import { App } from './presentation/App';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ParkProvider>
      <App />
    </ParkProvider>
  </React.StrictMode>
);
