require('dotenv').config();

const sendEmail = require('./utils/sendEmail');

const testEmail = async () => {
    try {
        await sendEmail(
            process.env.EMAIL_USER,
            'Beautiva Email System',
            `
            <div style="font-family: Arial; padding: 20px;">
                <h2 style="color: #e91e63;">Welcome to Beautiva!</h2>
                <p>Your reusable email system is working.</p>
                <h3>Your Beauty, Your Confidence.</h3>
            </div>
            `
        );

        console.log('Test completed successfully!');

    } catch (error) {
        console.error(error.message);
    }
};

testEmail();