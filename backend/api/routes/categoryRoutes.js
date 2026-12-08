const express = require('express');

const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');
const upload = require('../middleware/upload');

const {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory
} = require('../controllers/categoryController');

// READ - PUBLIC
router.get('/', getCategories);

// CREATE - ADMIN ONLY
router.post(
    '/',
    authMiddleware,
    adminMiddleware,
    upload.single('image'),
    createCategory
);

// UPDATE - ADMIN ONLY
router.put(
    '/:id',
    authMiddleware,
    adminMiddleware,
    upload.single('image'),
    updateCategory
);

// DELETE - ADMIN ONLY
router.delete(
    '/:id',
    authMiddleware,
    adminMiddleware,
    deleteCategory
);

module.exports = router;