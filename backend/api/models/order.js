const mongoose = require('mongoose');

// RETURN REQUEST SCHEMA
const returnRequestSchema = new mongoose.Schema({

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },

    product_name: {
        type: String,
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    reason: {
        type: String,
        enum: [
            'Damaged Product',
            'Wrong Product Received',
            'Product Not as Described',
            'Quality Issue',
            'Other'
        ],
        required: true
    },

    description: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ''
    },

    returnStatus: {
        type: String,
        enum: [
            'Requested',
            'Approved',
            'Rejected',
            'Product Returned'
        ],
        default: 'Requested'
    },

    refundStatus: {
        type: String,
        enum: [
            'Not Initiated',
            'Pending',
            'Processed'
        ],
        default: 'Not Initiated'
    },

    requestedAt: {
        type: Date,
        default: Date.now
    },

    processedAt: {
        type: Date,
        default: null
    }

}, { timestamps: true });


const orderSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },

            product_name: {
                type: String,
                required: true
            },

            price: {
                type: Number,
                required: true
            },

            quantity: {
                type: Number,
                required: true,
                min: 1
            }
        }
    ],

    shippingAddress: {
        fullName: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        address: {
            type: String,
            required: true
        },

        city: {
            type: String,
            required: true
        },

        state: {
            type: String,
            required: true
        },

        pincode: {
            type: String,
            required: true
        }
    },

    // ORIGINAL ORDER AMOUNT
    subtotalAmount: {
        type: Number,
        required: true
    },

    // APPLIED COUPON
    couponCode: {
        type: String,
        default: null
    },

    // COUPON DISCOUNT
    discountAmount: {
        type: Number,
        default: 0
    },

    // FINAL AMOUNT AFTER DISCOUNT
    totalAmount: {
        type: Number,
        required: true
    },

    paymentMethod: {
        type: String,
        enum: ['COD', 'ONLINE'],
        default: 'COD'
    },

    paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed'],
    default: 'Pending'
},

// RAZORPAY PAYMENT DETAILS
    razorpayOrderId: {
        type: String,
        default: null
    },

    razorpayPaymentId: {
        type: String,
        default: null
    },

    paymentVerifiedAt: {
        type: Date,
        default: null
    },

    deliveredAt: {
    type: Date,
    default: null
    },

    orderStatus: {
        type: String,
        enum: [
            'Pending',
            'Confirmed',
            'Shipped',
            'Delivered',
            'Cancelled'
        ],
        default: 'Pending'
    },

    // PRODUCT RETURN REQUESTS
    returnRequests: {
        type: [returnRequestSchema],
        default: []
    }

}, { timestamps: true });


const Order = mongoose.model('Order', orderSchema);

module.exports = Order;