const express = require('express');

const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');

const {
    getInventoryOverview,
    getInventoryProducts,
    adjustStock,
    getStockHistory
} = require('../controllers/inventoryController');


// PROTECT ALL INVENTORY ROUTES
router.use(authMiddleware);
router.use(adminMiddleware);


// INVENTORY OVERVIEW
router.get('/overview', getInventoryOverview);


// GET INVENTORY PRODUCTS
router.get('/', getInventoryProducts);


// GET PRODUCT STOCK HISTORY
router.get('/:productId/history', getStockHistory);


// ADJUST STOCK
router.patch('/:productId/adjust', adjustStock);


module.exports = router;