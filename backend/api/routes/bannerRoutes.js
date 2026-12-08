const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');

const {
    createBanner,
    getAllBanners,
    getActiveBanners,
    getBannerById,
    updateBanner,
    deleteBanner,
    toggleBannerStatus
} = require('../controllers/bannerController');

// =====================================
// CUSTOMER ROUTE
// =====================================

// Get active banners
router.get('/active', getActiveBanners);


// =====================================
// ADMIN ROUTES
// =====================================

// Get all banners
router.get(
    '/',
    authMiddleware,
    adminMiddleware,
    getAllBanners
);

// Create banner
router.post(
    '/',
    authMiddleware,
    adminMiddleware,
    createBanner
);

// Get single banner
router.get(
    '/:id',
    authMiddleware,
    adminMiddleware,
    getBannerById
);

// Update banner
router.put(
    '/:id',
    authMiddleware,
    adminMiddleware,
    updateBanner
);

// Delete banner
router.delete(
    '/:id',
    authMiddleware,
    adminMiddleware,
    deleteBanner
);

// Activate / Deactivate banner
router.patch(
    '/:id/toggle',
    authMiddleware,
    adminMiddleware,
    toggleBannerStatus
);

module.exports = router;