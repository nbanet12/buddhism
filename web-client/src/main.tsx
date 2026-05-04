import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '../styles.css';

if (import.meta.env.DEV) {
  console.warn('[web-client] 번들 실행됨', window.location.href);
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
