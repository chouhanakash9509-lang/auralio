import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Global error handler
window.addEventListener('error', (event) => {
  console.error('🚨 Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('🚨 Unhandled promise rejection:', event.reason);
});

// Safe render with fallback
try {
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log('✅ App rendered successfully');
} catch (error) {
  console.error('❌ Failed to render app:', error);
  
  // Fallback HTML if React fails completely
  document.getElementById('root').innerHTML = `
    <div style="
      min-height: 100vh;
      background: linear-gradient(135deg, #1e293b, #0f172a);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-family: system-ui, -apple-system, sans-serif;
      text-align: center;
      padding: 2rem;
    ">
      <div>
        <h1 style="font-size: 3rem; margin-bottom: 1rem;">🎵 Auralio Studio</h1>
        <h2 style="color: #ef4444; margin-bottom: 1rem;">Initialization Error</h2>
        <p style="margin-bottom: 2rem; color: #94a3b8;">The app encountered a startup error but is still accessible.</p>
        <button onclick="window.location.reload()" style="
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 0.5rem;
          font-size: 1.1rem;
          cursor: pointer;
          margin-right: 1rem;
        ">Reload App</button>
        <div style="margin-top: 2rem; font-size: 0.9rem; color: #64748b;">
          Error: ${error.message}
        </div>
      </div>
    </div>
  `;
}