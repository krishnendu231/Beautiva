const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');

const {
    createCoupon,
    getCoupons,
    validateCoupon,
    deleteCoupon
} = require('../controllers/couponController');

// ADMIN: CREATE COUPON
router.post('/add', authMiddleware, adminMiddleware, createCoupon);

// PUBLIC: GET ALL COUPONS
router.get('/', getCoupons);

// PUBLIC: VALIDATE COUPON
router.post('/validate', validateCoupon);

// ADMIN: DELETE COUPON
router.delete('/:id', authMiddleware, adminMiddleware, deleteCoupon);

module.exports = router;