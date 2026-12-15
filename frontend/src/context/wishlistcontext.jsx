import { createContext, useContext, useState } from 'react';
import API from '../api/axios';

const WishlistContext = createContext();

const API_URL = '/wishlist';

export const WishlistProvider = ({ children }) => {

    const [wishlist, setWishlist] = useState([]);

    // GET WISHLIST
    const getWishlist = async () => {
        try {
            const response = await API.get(API_URL);

            const products = response.data.wishlist?.products || [];

            setWishlist(products);

            return true;

        } catch (error) {
            console.error('Wishlist loading error:', error.response?.data || error.message);

            if (error.response?.status === 404) {
                setWishlist([]);
            }

            return false;
        }
    };

    // ADD TO WISHLIST
    const addToWishlist = async (productId) => {
        try {
            await API.post(`${API_URL}/add`, { productId });

            await getWishlist();

            return true;

        } catch (error) {
            console.error('Add wishlist error:', error.response?.data || error.message);
            return false;
        }
    };

    // REMOVE FROM WISHLIST
    const removeFromWishlist = async (productId) => {
        try {
            await API.delete(`${API_URL}/${productId}`);

            await getWishlist();

            return true;

        } catch (error) {
            console.error('Remove wishlist error:', error.response?.data || error.message);
            return false;
        }
    };

    // CLEAR WISHLIST
    const clearWishlist = async () => {
        try {
            await API.delete(`${API_URL}/clear`);

            setWishlist([]);

            return true;

        } catch (error) {
            console.error('Clear wishlist error:', error.response?.data || error.message);
            return false;
        }
    };

    // WISHLIST COUNT
    const wishlistCount = wishlist.length;

    return (
        <WishlistContext.Provider
            value={{
                wishlist,
                setWishlist,
                wishlistCount,
                getWishlist,
                addToWishlist,
                removeFromWishlist,
                clearWishlist
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => useContext(WishlistContext);