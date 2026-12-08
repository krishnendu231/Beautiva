const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
    createNotification,
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearNotifications
} = require('../controllers/notificationController');

// CREATE NOTIFICATION
router.post('/create', authMiddleware, createNotification);

// GET USER NOTIFICATIONS
router.get('/', authMiddleware, getNotifications);

// MARK ALL AS READ
router.put('/read-all', authMiddleware, markAllAsRead);

// MARK ONE NOTIFICATION AS READ
router.put('/:notificationId/read', authMiddleware, markAsRead);

// DELETE ONE NOTIFICATION
router.delete('/:notificationId', authMiddleware, deleteNotification);

// CLEAR ALL NOTIFICATIONS
router.delete('/', authMiddleware, clearNotifications);

module.exports = router;