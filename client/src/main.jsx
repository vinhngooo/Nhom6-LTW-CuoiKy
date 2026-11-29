import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

// Provider sẽ bọc thêm ở đây:
//   TV4: <Provider store={store}> (Redux Toolkit)
//   TV2: <AuthProvider>   TV1: <ThemeProvider>
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
