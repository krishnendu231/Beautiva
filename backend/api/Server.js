const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
console.log('Razorpay Key ID:', process.env.RAZORPAY_KEY_ID?.slice(0, 12));

console.log(
    'Razorpay Secret Loaded:',
    Boolean(process.env.RAZORPAY_KEY_SECRET)
);

console.log(
    'Razorpay Secret Length:',
    process.env.RAZORPAY_KEY_SECRET?.trim().length
);
const connectDB = require('./config/db');

const app = express();

// ================= MIDDLEWARE =================
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

// ================= HOME ROUTE =================
app.get('/', (req, res) => {
    res.send('Beautiva API is Running');
});

// ================= USER API =================
app.use('/api/users', require('./routes/userRoutes'));

// ================= CATEGORY API =================
app.use('/api/categories', require('./routes/categoryRoutes'));

// ================= PRODUCT API =================
app.use('/api/products', require('./routes/productRoutes'));

// ================= CART API =================
app.use('/api/cart', require('./routes/cartRoutes'));

// ================= ORDER API =================
app.use('/api/orders', require('./routes/orderRoutes'));

// ================= WISHLIST API =================
app.use('/api/wishlist', require('./routes/wishlistRoutes'));

// ================= REVIEW API =================
app.use('/api/reviews', require('./routes/reviewRoutes'));

// ================= NOTIFICATION API =================
app.use('/api/notifications', require('./routes/notificationRoutes'));

// ================= BRAND API =================
app.use('/api/brands', require('./routes/brandRoutes'));

// ================= ADDRESS API =================
app.use('/api/addresses', require('./routes/addressRoutes'));

// ================= COUPON API =================
app.use('/api/coupons', require('./routes/couponRoutes'));

// ================= DASHBOARD API =================
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// ================= INVENTORY API =================
app.use('/api/inventory', require('./routes/inventoryRoutes'));

// ================= BANNER API =================
app.use('/api/banners', require('./routes/bannerRoutes'));

// ================= CHATBOT API =================
app.use('/api/chatbot', require('./routes/chatbotRoutes'));

// ================= PORT =================
const PORT = process.env.PORT || 5000;

// ================= START SERVER =================
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Server Error:', error.message);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}

module.exports = app;

