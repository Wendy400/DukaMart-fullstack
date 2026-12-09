import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ProductProvider } from './context/ProductContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <AuthProvider>
      <ThemeProvider>
        <ProductProvider>
          <CartProvider>
              <App />
          </CartProvider>
        </ProductProvider>
      </ThemeProvider>
    </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
