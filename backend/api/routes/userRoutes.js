const express = require('express');
const router = express.Router();

const {
    registerUser,
    loginUser,
    verifyEmail,
    resendVerificationOTP,

    // Password reset
    forgotPassword,
    verifyResetOTP,
    resendResetOTP,
    resetPassword,

    getUserProfile,
    getAllCustomers
} = require('../controllers/userController');

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminmiddleware');


// REGISTER
router.post('/register', registerUser);


// LOGIN
router.post('/login', loginUser);


// EMAIL VERIFICATION
router.post('/verify-email', verifyEmail);


// RESEND VERIFICATION OTP
router.post('/resend-otp', resendVerificationOTP);


// PASSWORD RESET
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOTP);
router.post('/resend-reset-otp', resendResetOTP);
router.post('/reset-password', resetPassword);


// GET USER PROFILE (Protected)
router.get('/profile', authMiddleware, getUserProfile);


// ADMIN: GET ALL CUSTOMERS
router.get('/admin/all', authMiddleware, adminMiddleware, getAllCustomers);


module.exports = router;