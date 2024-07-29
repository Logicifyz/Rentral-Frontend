import React from 'react';
import ReactDOM from 'react-dom/client';  // Update this import
import './index.css';  // Ensure this path is correct
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));  // Create the root
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
