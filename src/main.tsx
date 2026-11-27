import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/hero-ledger.css';
import './styles/booking-corridor.css';
import { App } from './App';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Missing #root container');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);
