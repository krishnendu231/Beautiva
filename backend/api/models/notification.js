const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: [
                'Order',
                'Payment',
                'Shipping',
                'Promotion',
                'General'
            ],
            default: 'General'
        },

        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order',
            default: null
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Notification = mongoose.model(
    'Notification',
    notificationSchema
);

module.exports = Notification;