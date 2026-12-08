import { createContext, useContext, useState } from 'react';
import axios from 'axios';

const CartContext = createContext();

const API_URL = 'http://localhost:5000/api/cart';

export const CartProvider = ({ children }) => {

    const [cart, setCart] = useState({ items: [] });

    // AUTHORIZATION HEADER
    const getAuthConfig = () => {
        const token = localStorage.getItem('token');

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    };

    // ADD TO CART
    const addToCart = async (productId, quantity = 1) => {
        try {
            const response = await axios.post(
                `${API_URL}/add`,
                { productId, quantity },
                getAuthConfig()
            );

            setCart(response.data.cart || { items: [] });

            return true;

        } catch (error) {
            console.error('Add to cart error:', error.response?.data || error.message);
            return false;
        }
    };

    // GET CART
    const getCart = async () => {
        try {
            const response = await axios.get(
                `${API_URL}/`,
                getAuthConfig()
            );

            setCart(response.data.cart || { items: [] });

            return true;

        } catch (error) {
            console.error('Get cart error:', error.response?.data || error.message);

            if (error.response?.status === 404) {
                setCart({ items: [] });
            }

            return false;
        }
    };

    // UPDATE QUANTITY
    const updateQuantity = async (productId, quantity) => {
        try {
            const response = await axios.put(
                `${API_URL}/items/${productId}`,
                { quantity },
                getAuthConfig()
            );

            setCart(response.data.cart || { items: [] });

            return true;

        } catch (error) {
            console.error('Update quantity error:', error.response?.data || error.message);
            return false;
        }
    };

    // REMOVE PRODUCT
    const removeFromCart = async (productId) => {
        try {
            const response = await axios.delete(
                `${API_URL}/items/${productId}`,
                getAuthConfig()
            );

            setCart(response.data.cart || { items: [] });

            return true;

        } catch (error) {
            console.error('Remove cart item error:', error.response?.data || error.message);
            return false;
        }
    };

    // CLEAR CART AFTER ORDER
    const clearCart = async () => {
        try {
            await axios.delete(
                `${API_URL}/`,
                getAuthConfig()
            );

            setCart({ items: [] });

            return true;

        } catch (error) {

            if (error.response?.status === 404) {
                setCart({ items: [] });
                return true;
            }

            console.error('Clear cart error:', error.response?.data || error.message);

            return false;
        }
    };

    // TOTAL CART QUANTITY
    const cartCount = (cart.items || []).reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    return (
        <CartContext.Provider
            value={{
                cart,
                setCart,
                cartCount,
                addToCart,
                getCart,
                updateQuantity,
                removeFromCart,
                clearCart
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);