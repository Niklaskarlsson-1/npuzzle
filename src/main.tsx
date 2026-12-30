import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/index.css';
import App from './App.tsx';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Hittade inget #root-element');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
