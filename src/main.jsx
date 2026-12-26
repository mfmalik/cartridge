import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);

// Offline support on GitHub Pages (skipped in previews and on file://)
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.self === window.top) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
// Ask the browser not to evict your logs
navigator.storage?.persist?.().catch(() => {});
