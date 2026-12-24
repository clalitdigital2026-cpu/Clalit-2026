import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/heebo';
import '@fontsource-variable/space-grotesk';
import './hooks/device';
import './styles/global.css';
import { App } from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
