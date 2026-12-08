import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App.jsx';
import { CartProvider } from './context/cartcontext';
import { WishlistProvider } from './context/wishlistcontext';
import { AuthProvider } from './context/authcontext';

import './index.css';
import './App.css';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <CartProvider>
                <WishlistProvider>
                    <AuthProvider>
                        <App />
                    </AuthProvider>
                </WishlistProvider>
            </CartProvider>
        </BrowserRouter>
    </React.StrictMode>
);