import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { initErrorMonitor } from './services/errorMonitorService';

initErrorMonitor();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary sectionName="Ana Uygulama">
      <App />
    </AppErrorBoundary>
  </StrictMode>
);
