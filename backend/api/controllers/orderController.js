const mongoose = require('mongoose');
const crypto = require('crypto');

const Order = require('../models/order');
const Cart = require('../models/cart');
const User = require('../models/user');
const Product = require('../models/product');
const Coupon = require('../models/coupon');
const Notification = require('../models/notification');

const razorpay = require('../config/razorpay');
const sendEmail = require('../utils/sendEmail');
const generateInvoice = require('../utils/generateInvoice');

// =============================================
// CALCULATE ORDER DETAILS
// =============================================

const calculateOrderDetails = async (userId, couponCode, session = null) => {

    let cartQuery = Cart.findOne({ user: userId })
        .populate('items.product');

    if (session) {
        cartQuery = cartQuery.session(session);
    }

    const cart = await cartQuery;

    if (!cart || !cart.items || cart.items.length === 0) {
        throw new Error('Your cart is empty');
    }

    let subtotalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {

        const product = item.product;

        if (!product || !product.isActive) {
            throw new Error('A product in your cart is unavailable');
        }

        if (product.stock < item.quantity) {
            throw new Error(
                `Insufficient stock for ${product.product_name}`
            );
        }

        const price = Number(
            (
                product.price -
                (product.price * product.discount / 100)
            ).toFixed(2)
        );

        subtotalAmount += price * item.quantity;

        orderItems.push({
            product: product._id,
            product_name: product.product_name,
            price,
            quantity: item.quantity
        });
    }

    subtotalAmount = Number(subtotalAmount.toFixed(2));

    let discountAmount = 0;
    let appliedCouponCode = null;
    let couponId = null;
    let couponUsageLimit = null;

    if (couponCode && couponCode.trim()) {

        let query = Coupon.findOne({
            code: couponCode.trim().toUpperCase(),
            isActive: true
        });

        if (session) query = query.session(session);

        const coupon = await query;

        if (!coupon) {
            throw new Error('Invalid or inactive coupon');
        }

        if (new Date(coupon.expiryDate) < new Date()) {
            throw new Error('This coupon has expired');
        }

        if (coupon.usedCount >= coupon.usageLimit) {
            throw new Error('Coupon usage limit has been reached');
        }

        if (subtotalAmount < coupon.minOrderAmount) {
            throw new Error(
                `Minimum order amount is ₹${coupon.minOrderAmount}`
            );
        }

        if (coupon.discountType === 'Percentage') {

            discountAmount =
                subtotalAmount * coupon.discountValue / 100;

            if (coupon.maxDiscount !== null) {
                discountAmount = Math.min(
                    discountAmount,
                    coupon.maxDiscount
                );
            }

        } else if (coupon.discountType === 'Fixed') {

            discountAmount = coupon.discountValue;
        }

        discountAmount = Number(
            Math.min(discountAmount, subtotalAmount).toFixed(2)
        );

        appliedCouponCode = coupon.code;
        couponId = coupon._id;
        couponUsageLimit = coupon.usageLimit;
    }

    const totalAmount = Number(
        (subtotalAmount - discountAmount).toFixed(2)
    );

    return {
        cart,
        orderItems,
        subtotalAmount,
        discountAmount,
        couponCode: appliedCouponCode,
        couponId,
        couponUsageLimit,
        totalAmount
    };
};

// HELPER: CREATE NOTIFICATION SAFELY
const createOrderNotification = async (userId, title, message, type, orderId) => {
    try {
        await Notification.create({
            user: userId,
            title,
            message,
            type,
            order: orderId
        });
    } catch (error) {
        console.error('Notification Creation Error:', error);
    }
};

// =============================================
// SEND ORDER INVOICE THROUGH EMAIL
// =============================================

const sendOrderInvoiceEmail = async (orderId) => {

    try {

        // FETCH ORDER AND CUSTOMER DETAILS
        const order = await Order.findById(orderId)
            .populate(
                'user',
                'first_name last_name email mobile'
            );

        if (!order) {
            throw new Error('Order not found for invoice generation');
        }

        if (!order.user || !order.user.email) {
            throw new Error('Customer email address not found');
        }

        // GENERATE PDF INVOICE
        const invoiceBuffer = await generateInvoice(order);

        if (!invoiceBuffer || !Buffer.isBuffer(invoiceBuffer)) {
            throw new Error('Invoice PDF generation failed');
        }

        const customerName = [
            order.user.first_name,
            order.user.last_name
        ].filter(Boolean).join(' ') || 'Customer';

        const invoiceNumber = `BV-${order._id}`;

        // EMAIL CONTENT
        const emailHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>

            <body style="
                margin: 0;
                padding: 30px 10px;
                background-color: #FAF7F4;
                font-family: Arial, sans-serif;
                color: #34302F;
            ">

                <div style="
                    max-width: 600px;
                    margin: auto;
                    background-color: #FFFFFF;
                    border-radius: 12px;
                    overflow: hidden;
                    border: 1px solid #EADBD2;
                ">

                    <div style="
                        background-color: #EADBD2;
                        padding: 30px 20px;
                        text-align: center;
                    ">
                        <h1 style="
                            margin: 0;
                            color: #34302F;
                            font-size: 30px;
                            letter-spacing: 3px;
                        ">
                            BEAUTIVA
                        </h1>

                        <p style="
                            margin: 8px 0 0;
                            color: #817775;
                            font-size: 13px;
                        ">
                            Your Beauty, Your Confidence.
                        </p>
                    </div>

                    <div style="padding: 30px 25px;">

                        <h2 style="
                            color: #B8757B;
                            font-size: 22px;
                            margin-top: 0;
                        ">
                            Thank You for Shopping!
                        </h2>

                        <p>Hello ${customerName},</p>

                        <p>
                            Your order has been successfully placed with Beautiva.
                            ${order.paymentStatus === 'Paid'
                                ? 'Your payment has been successfully received.'
                                : 'Your order is confirmed. Payment will be collected upon delivery.'}
                        </p>

                        <div style="
                            background-color: #FAF7F4;
                            padding: 18px;
                            border-radius: 8px;
                            margin: 20px 0;
                        ">

                            <p style="margin: 5px 0;">
                                <strong>Invoice Number:</strong>
                                ${invoiceNumber}
                            </p>

                            <p style="margin: 5px 0;">
                                <strong>Order ID:</strong>
                                ${order._id}
                            </p>

                            <p style="margin: 5px 0;">
                                <strong>Payment Method:</strong>
                                ${order.paymentMethod}
                            </p>

                            <p style="margin: 5px 0;">
                                <strong>Payment Status:</strong>
                                ${order.paymentStatus}
                            </p>

                            <p style="
                                margin: 12px 0 5px;
                                font-size: 18px;
                                color: #B8757B;
                            ">
                                <strong>Total Amount: ₹${Number(order.totalAmount).toFixed(2)}</strong>
                            </p>

                        </div>

                        <p>
                            Your invoice is attached to this email as a PDF.
                            You can download it for your records.
                        </p>

                        <p>
                            Thank you for choosing Beautiva. We hope you enjoy
                            your shopping experience!
                        </p>

                        <p style="margin-top: 25px;">
                            Warm regards,<br>
                            <strong>Team Beautiva</strong>
                        </p>

                    </div>

                    <div style="
                        background-color: #FAF7F4;
                        padding: 18px;
                        text-align: center;
                        font-size: 12px;
                        color: #817775;
                    ">
                        © ${new Date().getFullYear()} Beautiva. All rights reserved.
                    </div>

                </div>

            </body>
            </html>
        `;

        // SEND EMAIL WITH PDF ATTACHMENT
        await sendEmail(
            order.user.email,
            `Your Beautiva Invoice - ${invoiceNumber}`,
            emailHTML,
            [
                {
                    filename: `Beautiva-Invoice-${order._id}.pdf`,
                    content: invoiceBuffer,
                    contentType: 'application/pdf'
                }
            ]
        );

        console.log(
            `Invoice email sent successfully to ${order.user.email}`
        );

    } catch (error) {

        // EMAIL FAILURE MUST NOT AFFECT ORDER SUCCESS
        console.error(
            'Invoice Email Error:',
            error.message
        );
    }
};
// HELPER: CHECK ADMIN
const checkAdmin = async (userId) => {
    const user = await User.findById(userId);
    return user && String(user.role).toLowerCase() === 'admin';
};


// =============================================
// PLACE COD ORDER
// =============================================

exports.placeOrder = async (req, res) => {

    let session;

    try {

        const userId = req.user.id;

        const {
            shippingAddress,
            paymentMethod,
            couponCode
        } = req.body;

        if (paymentMethod && paymentMethod !== 'COD') {
            return res.status(400).json({
                message: 'Online payments must use Razorpay.'
            });
        }

        const requiredFields = [
            'fullName',
            'phone',
            'address',
            'city',
            'state',
            'pincode'
        ];

        const validAddress = shippingAddress &&
            requiredFields.every(field =>
                typeof shippingAddress[field] === 'string' &&
                shippingAddress[field].trim() !== ''
            );

        if (!validAddress) {
            return res.status(400).json({
                message: 'Please provide a complete shipping address'
            });
        }

        session = await mongoose.startSession();

        let createdOrder;

        await session.withTransaction(async () => {

            const user = await User.findById(userId).session(session);

            if (!user) {
                throw new Error('User not found');
            }

            const details = await calculateOrderDetails(
                userId,
                couponCode,
                session
            );

            // DEDUCT PRODUCT STOCK
            for (const item of details.orderItems) {

                const result = await Product.updateOne(
                    {
                        _id: item.product,
                        stock: { $gte: item.quantity },
                        isActive: true
                    },
                    {
                        $inc: { stock: -item.quantity }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    throw new Error(
                        `Stock unavailable for ${item.product_name}`
                    );
                }
            }

            // INCREASE COUPON USAGE SAFELY
            if (details.couponId) {

                const result = await Coupon.updateOne(
                    {
                        _id: details.couponId,
                        isActive: true,
                        usedCount: { $lt: details.couponUsageLimit },
                        expiryDate: { $gte: new Date() }
                    },
                    {
                        $inc: { usedCount: 1 }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    throw new Error(
                        'Coupon is no longer available.'
                    );
                }
            }

            const orders = await Order.create([{

                user: userId,
                items: details.orderItems,
                shippingAddress,

                subtotalAmount: details.subtotalAmount,
                couponCode: details.couponCode,
                discountAmount: details.discountAmount,
                totalAmount: details.totalAmount,

                paymentMethod: 'COD',
                paymentStatus: 'Pending',
                orderStatus: 'Pending'

            }], { session });

            await Cart.deleteOne(
                { _id: details.cart._id },
                { session }
            );

            createdOrder = orders[0];
        });

        await createOrderNotification(
            userId,
            'Order Placed Successfully',
            `Your order #${createdOrder._id} has been placed successfully.`,
            'Order',
            createdOrder._id
        );
    // SEND CUSTOMER INVOICE
    await sendOrderInvoiceEmail(createdOrder._id);

        return res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            order: createdOrder
        });

    } catch (error) {

        console.error('Place COD Order Error:', error);

        return res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {

        if (session) {
            await session.endSession();
        }
    }
};


// =============================================
// CREATE RAZORPAY PAYMENT ORDER
// =============================================

exports.createPaymentOrder = async (req, res) => {

    try {

        const userId = req.user.id;
        const { couponCode } = req.body;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const details = await calculateOrderDetails(
            userId,
            couponCode
        );

        if (details.totalAmount <= 0) {
            return res.status(400).json({
                message: 'Invalid payment amount'
            });
        }

        const amountInPaise = Math.round(
            details.totalAmount * 100
        );

        const razorpayOrder = await razorpay.orders.create({

            amount: amountInPaise,
            currency: 'INR',

            receipt: `beautiva_${Date.now()}`,

            notes: {
                userId: String(userId)
            }
        });

        return res.status(201).json({

            success: true,
            message: 'Payment order created successfully',

            key: process.env.RAZORPAY_KEY_ID,

            razorpayOrderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,

            subtotalAmount: details.subtotalAmount,
            discountAmount: details.discountAmount,
            totalAmount: details.totalAmount

        });

    } catch (error) {

        console.error('Razorpay Order Creation Error:', error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =============================================
// VERIFY RAZORPAY PAYMENT
// =============================================

exports.verifyPayment = async (req, res) => {

    let session;

    try {

        const userId = req.user.id;

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            shippingAddress,
            couponCode
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                message: 'Payment details are incomplete'
            });
        }

        const requiredFields = [
            'fullName',
            'phone',
            'address',
            'city',
            'state',
            'pincode'
        ];

        const validAddress = shippingAddress &&
            requiredFields.every(field =>
                typeof shippingAddress[field] === 'string' &&
                shippingAddress[field].trim() !== ''
            );

        if (!validAddress) {
            return res.status(400).json({
                message: 'Please provide a complete shipping address'
            });
        }

        // CHECK FOR ALREADY PROCESSED PAYMENT
        const existingOrder = await Order.findOne({
            razorpayOrderId: razorpay_order_id,
            user: userId
        });

        if (existingOrder) {
            return res.status(200).json({
                success: true,
                message: 'Payment already verified',
                order: existingOrder
            });
        }

        // VERIFY RAZORPAY ORDER BELONGS TO THIS USER
        const razorpayOrder = await razorpay.orders.fetch(
            razorpay_order_id
        );

        if (
            razorpayOrder.notes?.userId !== String(userId) ||
            razorpayOrder.currency !== 'INR'
        ) {
            return res.status(400).json({
                message: 'Invalid Razorpay order'
            });
        }

        // VERIFY SIGNATURE
        const generatedSignature = crypto
            .createHmac(
                'sha256',
                process.env.RAZORPAY_KEY_SECRET
            )
            .update(
                `${razorpay_order_id}|${razorpay_payment_id}`
            )
            .digest('hex');

        const received = Buffer.from(
            razorpay_signature,
            'hex'
        );

        const expected = Buffer.from(
            generatedSignature,
            'hex'
        );

        if (
            received.length !== expected.length ||
            !crypto.timingSafeEqual(received, expected)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Payment signature verification failed'
            });
        }

        // FETCH PAYMENT DIRECTLY FROM RAZORPAY
        const payment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        if (
            payment.order_id !== razorpay_order_id ||
            payment.status !== 'captured' ||
            payment.currency !== 'INR' ||
            payment.amount !== razorpayOrder.amount
        ) {
            return res.status(400).json({
                message: 'Payment has not been successfully captured'
            });
        }

        session = await mongoose.startSession();

        let createdOrder;

        await session.withTransaction(async () => {

            // PREVENT DUPLICATE ORDER CREATION
            const duplicate = await Order.findOne({
                razorpayOrderId: razorpay_order_id
            }).session(session);

            if (duplicate) {
                createdOrder = duplicate;
                return;
            }

            const details = await calculateOrderDetails(
                userId,
                couponCode,
                session
            );

            const expectedAmount = Math.round(
                details.totalAmount * 100
            );

            if (
                expectedAmount !== razorpayOrder.amount ||
                expectedAmount !== payment.amount
            ) {
                throw new Error(
                    'Payment amount does not match the current order total.'
                );
            }

            // DEDUCT STOCK AFTER VERIFIED PAYMENT
            for (const item of details.orderItems) {

                const result = await Product.updateOne(
                    {
                        _id: item.product,
                        stock: { $gte: item.quantity },
                        isActive: true
                    },
                    {
                        $inc: { stock: -item.quantity }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    throw new Error(
                        `Stock unavailable for ${item.product_name}. Your payment needs to be reviewed by support.`
                    );
                }
            }

            // UPDATE COUPON USAGE
            if (details.couponId) {

                const result = await Coupon.updateOne(
                    {
                        _id: details.couponId,
                        isActive: true,
                        usedCount: { $lt: details.couponUsageLimit },
                        expiryDate: { $gte: new Date() }
                    },
                    {
                        $inc: { usedCount: 1 }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    throw new Error(
                        'Coupon is no longer available. Your payment needs to be reviewed by support.'
                    );
                }
            }

            // CREATE CONFIRMED PAID ORDER
            const orders = await Order.create([{

                user: userId,
                items: details.orderItems,
                shippingAddress,

                subtotalAmount: details.subtotalAmount,
                couponCode: details.couponCode,
                discountAmount: details.discountAmount,
                totalAmount: details.totalAmount,

                paymentMethod: 'ONLINE',
                paymentStatus: 'Paid',
                orderStatus: 'Confirmed',

                razorpayOrderId: razorpay_order_id,
                razorpayPaymentId: razorpay_payment_id,
                paymentVerifiedAt: new Date()

            }], { session });

            await Cart.deleteOne(
                { _id: details.cart._id },
                { session }
            );

            createdOrder = orders[0];
        });

        await createOrderNotification(
            userId,
            'Payment Successful',
            `Your payment was successful and order #${createdOrder._id} has been confirmed.`,
            'Order',
            createdOrder._id
        );
        // SEND CUSTOMER INVOICE
        await sendOrderInvoiceEmail(createdOrder._id);
        
        return res.status(200).json({
            success: true,
            message: 'Payment verified and order placed successfully',
            order: createdOrder
        });

    } catch (error) {

        console.error('Razorpay Verification Error:', error);

        return res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {

        if (session) {
            await session.endSession();
        }
    }
};


// GET LOGGED-IN USER'S ORDERS
exports.getUserOrders = async (req, res) => {

    try {

        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: orders.length,
            orders
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL ORDERS (ADMIN ONLY)
exports.getAllOrders = async (req, res) => {

    try {

        const orders = await Order.find()
            .populate('user', 'first_name last_name email mobile')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {

        console.error('Get All Orders Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch all orders.',
            error: error.message
        });
    }
};


// GET SINGLE ORDER
exports.getOrderById = async (req, res) => {

    try {

        const { orderId } = req.params;

        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: req.user.id
        }).populate('user', 'first_name last_name email');

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.status(200).json({ order });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// UPDATE ORDER STATUS (ADMIN ONLY)
exports.updateOrderStatus = async (req, res) => {

    try {

        const { orderId } = req.params;
        const { orderStatus } = req.body;

        const isAdmin = await checkAdmin(req.user.id);

        if (!isAdmin) {
            return res.status(403).json({
                message: 'Only admin can update order status'
            });
        }

        const allowedStatuses = [
            'Pending',
            'Confirmed',
            'Shipped',
            'Delivered',
            'Cancelled'
        ];

        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                message: 'Invalid order status'
            });
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        const previousStatus = order.orderStatus;

        if (previousStatus === orderStatus) {
            return res.status(200).json({
                message: 'Order status is already ' + orderStatus,
                order
            });
        }

        order.orderStatus = orderStatus;

        // RECORD DELIVERY DATE
        if (orderStatus === 'Delivered' && !order.deliveredAt) {
            order.deliveredAt = new Date();
        }

        await order.save();

        let notificationType = 'Order';

        if (['Shipped', 'Delivered'].includes(orderStatus)) {
            notificationType = 'Shipping';
        }

        await createOrderNotification(
            order.user,
            `Order ${orderStatus}`,
            `Your order #${order._id} status has been updated from ${previousStatus} to ${orderStatus}.`,
            notificationType,
            order._id
        );

        res.status(200).json({
            message: 'Order status updated successfully',
            order
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// CANCEL ORDER
exports.cancelOrder = async (req, res) => {

    let session;

    try {

        session = await mongoose.startSession();

        const userId = req.user.id;
        const { orderId } = req.params;

        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        let cancelledOrder;

        await session.withTransaction(async () => {

            const order = await Order.findOne({
                _id: orderId,
                user: userId
            }).session(session);

            if (!order) {
                throw new Error('Order not found');
            }

            if (!['Pending', 'Confirmed'].includes(order.orderStatus)) {
                throw new Error(
                    'This order can no longer be cancelled'
                );
            }

            if (order.paymentStatus === 'Paid') {
                throw new Error(
                    'This order is already paid. Please contact support for cancellation and refund.'
                );
            }

            for (const item of order.items) {

                await Product.updateOne(
                    { _id: item.product },
                    {
                        $inc: { stock: item.quantity }
                    },
                    { session }
                );
            }

            if (order.couponCode) {

                await Coupon.updateOne(
                    {
                        code: order.couponCode,
                        usedCount: { $gt: 0 }
                    },
                    {
                        $inc: { usedCount: -1 }
                    },
                    { session }
                );
            }

            order.orderStatus = 'Cancelled';

            await order.save({ session });

            cancelledOrder = order;
        });

        await createOrderNotification(
            userId,
            'Order Cancelled',
            `Your order #${cancelledOrder._id} has been cancelled successfully.`,
            'Order',
            cancelledOrder._id
        );

        res.status(200).json({
            message: 'Order cancelled successfully',
            order: cancelledOrder
        });

    } catch (error) {

        console.error('Cancel Order Error:', error);

        res.status(400).json({
            message: error.message
        });

    } finally {

        if (session) {
            await session.endSession();
        }
    }
};


// =============================================
// CUSTOMER RETURN MANAGEMENT
// =============================================


// REQUEST PRODUCT RETURN
exports.requestReturn = async (req, res) => {

    try {

        const { orderId } = req.params;

        const {
            productId,
            quantity,
            reason,
            description
        } = req.body;

        const allowedReasons = [
            'Damaged Product',
            'Wrong Product Received',
            'Product Not as Described',
            'Quality Issue',
            'Other'
        ];

        if (!mongoose.isValidObjectId(orderId) ||
            !mongoose.isValidObjectId(productId)) {

            return res.status(400).json({
                message: 'Invalid order or product ID'
            });
        }

        if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
            return res.status(400).json({
                message: 'Please provide a valid return quantity'
            });
        }

        if (!allowedReasons.includes(reason)) {
            return res.status(400).json({
                message: 'Please select a valid return reason'
            });
        }

        if (description && description.length > 500) {
            return res.status(400).json({
                message: 'Description cannot exceed 500 characters'
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        if (order.orderStatus !== 'Delivered') {
            return res.status(400).json({
                message: 'Only delivered orders can be returned'
            });
        }

        // USE DELIVERY DATE FOR RETURN PERIOD
        const deliveryDate = order.deliveredAt;

        if (!deliveryDate) {
            return res.status(400).json({
                message: 'Delivery date is unavailable. Please contact support.'
            });
        }

        const daysSinceDelivery =
            (Date.now() - new Date(deliveryDate).getTime()) /
            (1000 * 60 * 60 * 24);

        if (daysSinceDelivery > 7) {
            return res.status(400).json({
                message: 'The 7-day return period has expired'
            });
        }

        const orderItem = order.items.find(
            item => String(item.product) === String(productId)
        );

        if (!orderItem) {
            return res.status(404).json({
                message: 'Product not found in this order'
            });
        }

        if (Number(quantity) > orderItem.quantity) {
            return res.status(400).json({
                message: 'Return quantity cannot exceed purchased quantity'
            });
        }

        const existingRequest = order.returnRequests.find(
            request => String(request.product) === String(productId)
        );

        if (existingRequest) {
            return res.status(400).json({
                message: 'A return request already exists for this product'
            });
        }

        order.returnRequests.push({
            product: productId,
            product_name: orderItem.product_name,
            quantity: Number(quantity),
            reason,
            description: description || '',
            returnStatus: 'Requested',
            refundStatus: 'Not Initiated',
            requestedAt: new Date()
        });

        await order.save();

        await createOrderNotification(
            req.user.id,
            'Return Request Submitted',
            `Your return request for ${orderItem.product_name} has been submitted.`,
            'Order',
            order._id
        );

        res.status(201).json({
            success: true,
            message: 'Return request submitted successfully',
            returnRequests: order.returnRequests
        });

    } catch (error) {

        console.error('Request Return Error:', error);

        res.status(500).json({
            message: error.message
        });
    }
};


// CANCEL PENDING RETURN REQUEST
exports.cancelReturnRequest = async (req, res) => {

    try {

        const { orderId, returnId } = req.params;

        if (
            !mongoose.isValidObjectId(orderId) ||
            !mongoose.isValidObjectId(returnId)
        ) {
            return res.status(400).json({
                message: 'Invalid order or return ID'
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        const returnRequest = order.returnRequests.id(returnId);

        if (!returnRequest) {
            return res.status(404).json({
                message: 'Return request not found'
            });
        }

        if (returnRequest.returnStatus !== 'Requested') {
            return res.status(400).json({
                message: 'Only pending return requests can be cancelled'
            });
        }

        returnRequest.deleteOne();

        await order.save();

        res.status(200).json({
            success: true,
            message: 'Return request cancelled successfully'
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// GET LOGGED-IN CUSTOMER'S RETURN REQUESTS
exports.getUserReturnRequests = async (req, res) => {

    try {

        const orders = await Order.find({
            user: req.user.id,
            'returnRequests.0': { $exists: true }
        })
            .sort({ createdAt: -1 });

        const returnRequests = [];

        orders.forEach(order => {

            order.returnRequests.forEach(request => {

                returnRequests.push({
                    ...request.toObject(),
                    orderId: order._id,
                    orderStatus: order.orderStatus,
                    totalAmount: order.totalAmount
                });
            });
        });

        res.status(200).json({
            success: true,
            count: returnRequests.length,
            returnRequests
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};


// =============================================
// ADMIN RETURN AND REFUND MANAGEMENT
// =============================================


// GET ALL RETURN REQUESTS (ADMIN)
exports.getAllReturnRequests = async (req, res) => {

    try {

        const isAdmin = await checkAdmin(req.user.id);

        if (!isAdmin) {
            return res.status(403).json({
                message: 'Admin privileges required'
            });
        }

        const orders = await Order.find({
            'returnRequests.0': { $exists: true }
        })
            .populate('user', 'first_name last_name email mobile')
            .sort({ createdAt: -1 });

        const returnRequests = [];

        orders.forEach(order => {

            order.returnRequests.forEach(request => {

                returnRequests.push({
                    ...request.toObject(),
                    orderId: order._id,
                    customer: order.user,
                    orderStatus: order.orderStatus,
                    paymentStatus: order.paymentStatus,
                    paymentMethod: order.paymentMethod,
                    totalAmount: order.totalAmount
                });
            });
        });

        res.status(200).json({
            success: true,
            count: returnRequests.length,
            returnRequests
        });

    } catch (error) {

        console.error('Get Return Requests Error:', error);

        res.status(500).json({
            message: error.message
        });
    }
};


// ADMIN APPROVE / REJECT RETURN AND UPDATE REFUND
exports.updateReturnRequest = async (req, res) => {

    try {

        const isAdmin = await checkAdmin(req.user.id);

        if (!isAdmin) {
            return res.status(403).json({
                message: 'Admin privileges required'
            });
        }

        const { orderId, returnId } = req.params;

        const { returnStatus, refundStatus } = req.body;

        if (
            !mongoose.isValidObjectId(orderId) ||
            !mongoose.isValidObjectId(returnId)
        ) {
            return res.status(400).json({
                message: 'Invalid order or return ID'
            });
        }

        const allowedReturnStatuses = [
            'Approved',
            'Rejected',
            'Product Returned'
        ];

        const allowedRefundStatuses = [
            'Not Initiated',
            'Pending',
            'Processed'
        ];

        if (
            returnStatus !== undefined &&
            !allowedReturnStatuses.includes(returnStatus)
        ) {
            return res.status(400).json({
                message: 'Invalid return status'
            });
        }

        if (
            refundStatus !== undefined &&
            !allowedRefundStatuses.includes(refundStatus)
        ) {
            return res.status(400).json({
                message: 'Invalid refund status'
            });
        }

        if (returnStatus === undefined && refundStatus === undefined) {
            return res.status(400).json({
                message: 'Provide a return status or refund status'
            });
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        const returnRequest = order.returnRequests.id(returnId);

        if (!returnRequest) {
            return res.status(404).json({
                message: 'Return request not found'
            });
        }

        if (returnStatus !== undefined) {

            if (
                ['Rejected', 'Product Returned'].includes(
                    returnRequest.returnStatus
                )
            ) {
                return res.status(400).json({
                    message: 'This return request has already been completed'
                });
            }

            if (
                returnStatus === 'Product Returned' &&
                returnRequest.returnStatus !== 'Approved'
            ) {
                return res.status(400).json({
                    message: 'Approve the return before marking the product returned'
                });
            }

            if (returnStatus === 'Rejected' &&
                returnRequest.returnStatus !== 'Requested') {
                return res.status(400).json({
                    message: 'Only pending requests can be rejected'
                });
            }

            if (returnStatus === 'Approved' &&
                returnRequest.returnStatus !== 'Requested') {
                return res.status(400).json({
                    message: 'Only pending requests can be approved'
                });
            }

            returnRequest.returnStatus = returnStatus;

            if (returnStatus === 'Approved') {
                returnRequest.refundStatus = 'Pending';
            }

            if (returnStatus === 'Rejected') {
                returnRequest.refundStatus = 'Not Initiated';
            }

            if (returnStatus === 'Product Returned') {
                returnRequest.refundStatus = 'Pending';
            }

            returnRequest.processedAt = new Date();
        }

        if (refundStatus !== undefined) {

            if (returnRequest.returnStatus !== 'Product Returned') {
                return res.status(400).json({
                    message: 'Mark the product as returned before processing its refund'
                });
            }

            if (returnRequest.refundStatus === 'Processed') {
                return res.status(400).json({
                    message: 'This refund has already been processed'
                });
            }

            if (refundStatus === 'Not Initiated') {
                return res.status(400).json({
                    message: 'Refund cannot be reset to Not Initiated'
                });
            }

            returnRequest.refundStatus = refundStatus;
        }

        await order.save();

        await createOrderNotification(
            order.user,
            'Return Request Updated',
            `Your return request for ${returnRequest.product_name} is now ${returnRequest.returnStatus}. Refund status: ${returnRequest.refundStatus}.`,
            'Order',
            order._id
        );

        res.status(200).json({
            success: true,
            message: 'Return request updated successfully',
            returnRequest
        });

    } catch (error) {

        console.error('Update Return Request Error:', error);

        res.status(500).json({
            message: error.message
        });
    }
};
