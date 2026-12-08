const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');

const upload = require('../middleware/upload');

const {
    addBrand,
    getBrands,
    getBrandById,
    updateBrand,
    deleteBrand
} = require('../controllers/brandController');

// PUBLIC ROUTES
router.get('/', getBrands);
router.get('/:id', getBrandById);

// ADMIN ROUTES
router.post(
    '/add',
    authMiddleware,
    adminMiddleware,
    upload.single('logo'),
    addBrand
);

router.put(
    '/:id',
    authMiddleware,
    adminMiddleware,
    upload.single('logo'),
    updateBrand
);

router.delete(
    '/:id',
    authMiddleware,
    adminMiddleware,
    deleteBrand
);

module.exports = router;