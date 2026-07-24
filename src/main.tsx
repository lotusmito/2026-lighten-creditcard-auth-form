import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppFrontend from './AppFrontend.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppFrontend />
  </StrictMode>,
);
