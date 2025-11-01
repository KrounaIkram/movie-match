import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '@ionic/react/css/core.css';
import './theme/variables.css';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

// Après ReactDOM.render ou createRoot
defineCustomElements(window);
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
