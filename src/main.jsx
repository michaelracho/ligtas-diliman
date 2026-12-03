import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/figtree/index.css';
import 'leaflet/dist/leaflet.css';
import './styles.css';
import { ensureSeed } from './data/seed';
import { I18nProvider } from './i18n';
import App from './App';
import { registerSW } from 'virtual:pwa-register';

ensureSeed();
registerSW({ immediate: true });

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </React.StrictMode>,
);
