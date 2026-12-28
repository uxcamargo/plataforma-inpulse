import '@fontsource-variable/archivo/wdth.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { App } from './App';
import { Provedor } from './loja';
import './estilos.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode><HashRouter><Provedor><App /></Provedor></HashRouter></StrictMode>,
);
