import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Clean up any invalid localStorage values
const cleanupLocalStorage = () => {
  const currentUser = localStorage.getItem('currentUser');
  if (currentUser === 'undefined' || currentUser === 'null') {
    localStorage.removeItem('currentUser');
  }
  const authToken = localStorage.getItem('authToken');
  if (authToken === 'undefined' || authToken === 'null') {
    localStorage.removeItem('authToken');
  }
};

cleanupLocalStorage();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
