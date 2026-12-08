const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');

const {
    addReview,
    getProductReviews,
    updateReview,
    deleteReview,
    getAllReviews,
    adminDeleteReview
} = require('../controllers/reviewController');

// PUBLIC ROUTES
router.get('/product/:productId', getProductReviews);

// CUSTOMER ROUTES
router.post('/add', authMiddleware, addReview);
router.put('/:reviewId', authMiddleware, updateReview);
router.delete('/:reviewId', authMiddleware, deleteReview);

// ADMIN ROUTES
router.get('/admin/all', authMiddleware, adminMiddleware, getAllReviews);
router.delete('/admin/:reviewId', authMiddleware, adminMiddleware, adminDeleteReview);

module.exports = router;