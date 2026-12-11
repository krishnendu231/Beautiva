require('dotenv').config();

const razorpay = require('./config/razorpay');

async function testRazorpay() {

    // Check environment variables safely
    console.log('\n========== RAZORPAY CREDENTIAL CHECK ==========');

    console.log(
        'Key ID Prefix:',
        process.env.RAZORPAY_KEY_ID?.trim().slice(0, 9) || 'MISSING'
    );

    console.log(
        'Secret Loaded:',
        Boolean(process.env.RAZORPAY_KEY_SECRET?.trim())
    );

    console.log(
        'Secret Length:',
        process.env.RAZORPAY_KEY_SECRET?.trim().length || 0
    );

    console.log('===============================================\n');

    try {

        const order = await razorpay.orders.create({
            amount: 10000,
            currency: 'INR',
            receipt: `test_${Date.now()}`
        });

        console.log('Razorpay connection successful!');
        console.log('Test Order ID:', order.id);

    } catch (error) {

             console.log('\n========== RAZORPAY ERROR DETAILS ==========');

        console.log('Status Code:', error.statusCode);
        console.log('Message:', error.message);
        console.log('Error Object:', error.error);
        console.log('Response Data:', error.response?.data);

        console.log('============================================\n');

    }
}

testRazorpay();