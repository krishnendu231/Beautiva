
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authmiddleware');

const {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
    clearWishlist
} = require('../controllers/wishlistController');

// Add product to wishlist
router.post('/add', authMiddleware, addToWishlist);

// Get logged-in user's wishlist
router.get('/', authMiddleware, getWishlist);

// Remove product from wishlist
router.delete('/:productId', authMiddleware, removeFromWishlist);

// Clear entire wishlist
router.delete('/clear', authMiddleware, clearWishlist);

module.exports = router;
