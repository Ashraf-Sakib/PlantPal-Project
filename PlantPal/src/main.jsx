import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { startLenis } from './lenisInit'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
// Register service worker only in production builds
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: '/' })
      .then((reg) => {
        console.log("Service worker registered.", reg);
      })
      .catch((err) => {
        console.warn("Service worker registration failed: ", err);
      });
  });
}

// Start Lenis for smooth scrolling. This is safe to call after rendering.
// It guards against double-init during HMR by the module itself.
startLenis()
