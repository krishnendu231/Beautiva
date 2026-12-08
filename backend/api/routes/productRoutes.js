const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');
const upload = require('../middleware/upload');

const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require('../controllers/ProductController');

// ADMIN ROUTES

router.post(
    '/add',
    authMiddleware,
    adminMiddleware,
    upload.single('image'),
    createProduct
);

router.put(
    '/:id',
    authMiddleware,
    adminMiddleware,
    upload.single('image'),
    updateProduct
);

router.delete(
    '/:id',
    authMiddleware,
    adminMiddleware,
    deleteProduct
);

// PUBLIC ROUTES

router.get('/', getProducts);

router.get('/:id', getProductById);

module.exports = router;