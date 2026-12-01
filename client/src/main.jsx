import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './contexts/AuthContext';

// Provider sẽ bọc thêm ở đây:
//   TV4: <Provider store={store}> (Redux Toolkit)
//   TV1: <ThemeProvider>
//tv2 da boc AuthProvider cho App



createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>  
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
