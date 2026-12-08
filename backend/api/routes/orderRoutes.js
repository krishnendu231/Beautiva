const express = require('express');
const router = express.Router();

const authmiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');

const {
    placeOrder,
    createPaymentOrder,
    verifyPayment,
    getUserOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    cancelOrder,
    requestReturn,
    cancelReturnRequest,
    getUserReturnRequests,
    getAllReturnRequests,
    updateReturnRequest
} = require('../controllers/orderController');

// ================= CUSTOMER ROUTES =================

// COD order placement
router.post('/place', authmiddleware, placeOrder);

// Razorpay payment
router.post('/create-payment', authmiddleware, createPaymentOrder);
router.post('/verify-payment', authmiddleware, verifyPayment);

// Customer orders
router.get('/user', authmiddleware, getUserOrders);

// Customer return requests
router.get('/user/returns', authmiddleware, getUserReturnRequests);

// Request a product return
router.post('/user/:orderId/return', authmiddleware, requestReturn);

// Cancel a pending return request
router.delete(
    '/user/:orderId/return/:returnId',
    authmiddleware,
    cancelReturnRequest
);

// Cancel an order
router.patch('/user/:orderId/cancel', authmiddleware, cancelOrder);

// Get a particular order
router.get('/user/:orderId', authmiddleware, getOrderById);


// ================= ADMIN ROUTES =================

// Get all orders
router.get('/admin/all', authmiddleware, adminMiddleware, getAllOrders);

// Get all customer return requests
router.get('/admin/returns', authmiddleware, adminMiddleware, getAllReturnRequests);

// Approve/reject return and update refund status
router.put(
    '/admin/:orderId/returns/:returnId',
    authmiddleware,
    adminMiddleware,
    updateReturnRequest
);

// Update order status
router.put('/:orderId/status', authmiddleware, adminMiddleware, updateOrderStatus);

module.exports = router;