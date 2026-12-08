const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');

const {
    getDashboardOverview
} = require('../controllers/dashboardController');

router.get(
    '/overview',
    authMiddleware,
    adminMiddleware,
    getDashboardOverview
);

module.exports = router;