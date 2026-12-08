const mongoose = require('mongoose');
const Notification = require('../models/notification');


// 1. CREATE NOTIFICATION
const createNotification = async (req, res) => {
    try {

        const userId = req.user.id;

        const { title, message, type, orderId } = req.body;

        if (!title || !message) {
            return res.status(400).json({
                message: 'Title and message are required'
            });
        }

        if (orderId && !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: 'Invalid Order ID'
            });
        }

        const notification = await Notification.create({
            user: userId,
            title,
            message,
            type: type || 'General',
            order: orderId || null
        });

        res.status(201).json({
            message: 'Notification created successfully',
            notification
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// 2. GET USER NOTIFICATIONS
const getNotifications = async (req, res) => {
    try {

        const userId = req.user.id;

        const notifications = await Notification.find({
            user: userId
        })
            .populate('order', 'totalAmount orderStatus')
            .sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            user: userId,
            isRead: false
        });

        res.status(200).json({
            message: 'Notifications fetched successfully',
            totalNotifications: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// 3. MARK ONE NOTIFICATION AS READ
const markAsRead = async (req, res) => {
    try {

        const userId = req.user.id;
        const { notificationId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                message: 'Invalid Notification ID'
            });
        }

        const notification = await Notification.findOneAndUpdate(
            {
                _id: notificationId,
                user: userId
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                message: 'Notification not found'
            });
        }

        res.status(200).json({
            message: 'Notification marked as read',
            notification
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// 4. MARK ALL NOTIFICATIONS AS READ
const markAllAsRead = async (req, res) => {
    try {

        const userId = req.user.id;

        await Notification.updateMany(
            {
                user: userId,
                isRead: false
            },
            {
                isRead: true
            }
        );

        res.status(200).json({
            message: 'All notifications marked as read'
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// 5. DELETE ONE NOTIFICATION
const deleteNotification = async (req, res) => {
    try {

        const userId = req.user.id;
        const { notificationId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                message: 'Invalid Notification ID'
            });
        }

        const notification = await Notification.findOneAndDelete({
            _id: notificationId,
            user: userId
        });

        if (!notification) {
            return res.status(404).json({
                message: 'Notification not found'
            });
        }

        res.status(200).json({
            message: 'Notification deleted successfully'
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// 6. CLEAR ALL NOTIFICATIONS
const clearNotifications = async (req, res) => {
    try {

        const userId = req.user.id;

        await Notification.deleteMany({
            user: userId
        });

        res.status(200).json({
            message: 'All notifications deleted successfully'
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


module.exports = {
    createNotification,
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearNotifications
};