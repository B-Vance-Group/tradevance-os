import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { installLocaleObserver } from './i18n';

// Install the locale observer globally on mount
// It will read the current language from localStorage to keep the DOM translated.
installLocaleObserver(() => {
  return (localStorage.getItem('tradevance-lang') || 'en') as any;
});

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>
);
