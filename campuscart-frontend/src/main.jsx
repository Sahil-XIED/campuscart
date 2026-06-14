// campuscart-frontend/src/main.jsx

import React    from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App      from './App';
import { AuthProvider }     from './context/AuthContext';
import { SocketProvider }   from './context/SocketContext';
import { WishlistProvider } from './context/WishlistContext';
import './index.css';
import { NotificationProvider } from './context/NotificationContext';


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
     <AuthProvider>
  <SocketProvider>
    <WishlistProvider>
      <NotificationProvider>  
        <App />
      </NotificationProvider>
    </WishlistProvider>
  </SocketProvider>
</AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);