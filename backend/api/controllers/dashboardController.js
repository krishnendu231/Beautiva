const Product = require('../models/Product');
const Order = require('../models/order');
const User = require('../models/user');

// ================= ADMIN DASHBOARD OVERVIEW =================

const getDashboardOverview = async (req, res) => {
    try {

        // FETCH DASHBOARD STATISTICS
        const [
            totalProducts,
            totalCustomers,
            totalOrders,
            pendingOrders,
            deliveredOrders,
            lowStockProducts,
            revenueResult,
            recentOrders
        ] = await Promise.all([

            // TOTAL PRODUCTS
            Product.countDocuments(),

            // TOTAL CUSTOMERS (EXCLUDING ADMINS)
            User.countDocuments({ role: 'user' }),

            // TOTAL ORDERS
            Order.countDocuments(),

            // PENDING ORDERS
            Order.countDocuments({ orderStatus: 'Pending' }),

            // DELIVERED ORDERS
            Order.countDocuments({ orderStatus: 'Delivered' }),

            // LOW STOCK PRODUCTS
            Product.find({ stock: { $lte: 5 } })
                .select('product_name price stock image')
                .limit(10),

            // TOTAL REVENUE FROM PAID ORDERS
            Order.aggregate([
                {
                    $match: {
                        paymentStatus: 'Paid'
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: '$totalAmount' }
                    }
                }
            ]),

            // RECENT FIVE ORDERS
            Order.find()
                .populate('user', 'first_name last_name email')
                .sort({ createdAt: -1 })
                .limit(5)
        ]);

        const totalRevenue =
            revenueResult.length > 0
                ? revenueResult[0].totalRevenue
                : 0;

        // RESPONSE
        res.status(200).json({

            success: true,

            statistics: {
                totalProducts,
                totalCustomers,
                totalOrders,
                totalRevenue,
                pendingOrders,
                deliveredOrders,
                lowStockCount: lowStockProducts.length
            },

            recentOrders,

            lowStockProducts

        });

    } catch (error) {

        console.error('Dashboard Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard statistics.',
            error: error.message
        });

    }
};

module.exports = {
    getDashboardOverview
};