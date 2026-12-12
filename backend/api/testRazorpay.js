require('dotenv').config();

const razorpay = require('./config/razorpay');

async function testRazorpay() {
    try {
        const order = await razorpay.orders.create({
            amount: 10000,
            currency: 'INR',
            receipt: `test_${Date.now()}`
        });

        console.log('Razorpay connection successful!');
        console.log('Order ID:', order.id);

    } catch (error) {
        console.log('Razorpay connection failed!');
        console.log('Status Code:', error.statusCode);
        console.log('Error:', error.error?.description);
        console.log('Error Code:', error.error?.code);
    }
}

testRazorpay();