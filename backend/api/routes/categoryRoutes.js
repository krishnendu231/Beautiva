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
    upload.array('images', 10),
    createCategory
);

// UPDATE - ADMIN ONLY
router.put(
    '/:id',
    authMiddleware,
    adminMiddleware,
    upload.array('images', 10),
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