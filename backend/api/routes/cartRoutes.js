const express = require('express');
const router = express.Router();

const authmiddleware = require('../middleware/authMiddleware');

const {
    addToCart,
    getCart,
    updateCart,
    removeFromCart,
    clearCart
} = require('../controllers/cartController');

// ADD TO CART
router.post('/add', authmiddleware, addToCart);

// GET LOGGED-IN USER'S CART
router.get('/', authmiddleware, getCart);

// UPDATE PRODUCT QUANTITY
router.put('/items/:productId', authmiddleware, updateCart);

// REMOVE PRODUCT
router.delete('/items/:productId', authmiddleware, removeFromCart);

// CLEAR CART
router.delete('/', authmiddleware, clearCart);

module.exports = router;