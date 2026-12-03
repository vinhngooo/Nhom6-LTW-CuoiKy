import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import store from './store/index.js';
import './index.css';

// Provider sẽ bọc thêm ở đây:
//   TV4: <Provider store={store}> (Redux Toolkit) – đã gắn
//   TV2: <AuthProvider>   TV1: <ThemeProvider>
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
