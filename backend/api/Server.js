const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const connectDB = require('./config/db');

const app = express();

// ================= MIDDLEWARE =================

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

// ================= DATABASE CONNECTION =================

app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('Database Connection Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Database connection failed'
        });
    }
});

// ================= HOME ROUTE =================

app.get('/', (req, res) => {
    res.send('Beautiva API is Running');
});

// ================= API ROUTES =================

app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/brands', require('./routes/brandRoutes'));
app.use('/api/addresses', require('./routes/addressRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/inventory', require('./routes/inventoryRoutes'));
app.use('/api/banners', require('./routes/bannerRoutes'));
app.use('/api/chatbot', require('./routes/chatbotRoutes'));

// ================= LOCAL SERVER =================

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, async () => {
        try {
            await connectDB();
            console.log(`Beautiva server running on port ${PORT}`);
        } catch (error) {
            console.error('Server Error:', error.message);
            process.exit(1);
        }
    });
}

// ================= EXPORT APP =================

module.exports = app;
