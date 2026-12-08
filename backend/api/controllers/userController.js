const User = require('../models/user');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');


// Generate JWT Token
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};


// Generate 6-digit OTP
const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};


// Hash OTP before storing
const hashOTP = (otp) => {
    return crypto.createHash('sha256').update(otp).digest('hex');
};


// ================= REGISTER USER =================
exports.registerUser = async (req, res) => {
    try {
        const {
            first_name,
            last_name,
            email,
            password,
            mobile
        } = req.body;

        if (!first_name || !last_name || !email || !password || !mobile) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const otp = generateOTP();

        const user = await User.create({
            first_name,
            last_name,
            email: normalizedEmail,
            password,
            mobile,
            isEmailVerified: false,
            emailVerificationOTP: hashOTP(otp),
            emailVerificationOTPExpiry: new Date(Date.now() + 10 * 60 * 1000)
        });

        try {
            await sendEmail(
                user.email,
                'Verify Your Beautiva Account',
                `
                <div style="font-family: Arial; padding: 25px; max-width: 500px; margin: auto;">
                    <h2 style="color: #e91e63;">Welcome to Beautiva!</h2>
                    <p>Hello ${user.first_name},</p>
                    <p>Thank you for registering with Beautiva.</p>
                    <p>Use the following OTP to verify your email address:</p>
                    <h1 style="color: #e91e63; letter-spacing: 8px;">${otp}</h1>
                    <p>This OTP expires in 10 minutes.</p>
                    <strong>Your Beauty, Your Confidence.</strong>
                </div>
                `
            );
        } catch (emailError) {
            console.error('Verification email failed:', emailError.message);

            return res.status(201).json({
                message: 'Account created, but verification email could not be sent. Please request a new OTP.',
                verificationRequired: true,
                email: user.email
            });
        }

        res.status(201).json({
            message: 'Registration successful. Please verify your email.',
            verificationRequired: true,
            email: user.email
        });

    } catch (error) {
        console.error('Registration Error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        res.status(500).json({
            message: 'Registration failed'
        });
    }
};


// ================= VERIFY EMAIL =================
exports.verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: 'Email and OTP are required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select('+emailVerificationOTP +emailVerificationOTPExpiry');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({
                message: 'Email is already verified'
            });
        }

        if (!user.emailVerificationOTP || !user.emailVerificationOTPExpiry) {
            return res.status(400).json({
                message: 'No active OTP found. Please request a new OTP.'
            });
        }

        if (user.emailVerificationOTPExpiry < new Date()) {
            return res.status(400).json({
                message: 'OTP has expired. Please request a new OTP.'
            });
        }

        if (hashOTP(otp.toString()) !== user.emailVerificationOTP) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        user.isEmailVerified = true;
        user.emailVerificationOTP = undefined;
        user.emailVerificationOTPExpiry = undefined;

        await user.save();

        res.status(200).json({
            message: 'Email verified successfully. You can now log in.'
        });

    } catch (error) {
        console.error('Email Verification Error:', error);

        res.status(500).json({
            message: 'Email verification failed'
        });
    }
};


// ================= RESEND VERIFICATION OTP =================
exports.resendVerificationOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Email is required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({
                message: 'Email is already verified'
            });
        }

        const otp = generateOTP();

        user.emailVerificationOTP = hashOTP(otp);
        user.emailVerificationOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);

        await user.save();

        await sendEmail(
            user.email,
            'Your New Beautiva Verification OTP',
            `
            <div style="font-family: Arial; padding: 25px;">
                <h2 style="color: #e91e63;">Beautiva Email Verification</h2>
                <p>Your new verification OTP is:</p>
                <h1 style="color: #e91e63; letter-spacing: 8px;">${otp}</h1>
                <p>This OTP expires in 10 minutes.</p>
            </div>
            `
        );

        res.status(200).json({
            message: 'A new verification OTP has been sent to your email.'
        });

    } catch (error) {
        console.error('Resend OTP Error:', error);

        res.status(500).json({
            message: 'Unable to send verification OTP'
        });
    }
};


// ================= FORGOT PASSWORD =================
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Email is required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        // Generic response prevents revealing whether an account exists.
        const successMessage =
            'If an account exists with this email, a password reset OTP has been sent.';

        if (!user || user.isEmailVerified === false) {
            return res.status(200).json({
                message: successMessage
            });
        }

        const otp = generateOTP();

        user.passwordResetOTP = hashOTP(otp);
        user.passwordResetOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
        user.passwordResetVerified = false;

        await user.save();

        try {
            await sendEmail(
                user.email,
                'Beautiva Password Reset OTP',
                `
                <div style="font-family: Arial; padding: 25px; max-width: 500px; margin: auto;">
                    <h2 style="color: #e91e63;">Reset Your Password</h2>

                    <p>Hello ${user.first_name},</p>

                    <p>We received a request to reset your Beautiva account password.</p>

                    <p>Your password reset OTP is:</p>

                    <h1 style="color: #e91e63; letter-spacing: 8px;">${otp}</h1>

                    <p>This OTP expires in 10 minutes.</p>

                    <p>If you did not request a password reset, you can ignore this email.</p>

                    <br>
                    <strong>Your Beauty, Your Confidence.</strong>
                </div>
                `
            );
        } catch (emailError) {
            user.passwordResetOTP = undefined;
            user.passwordResetOTPExpiry = undefined;
            user.passwordResetVerified = false;

            await user.save();

            console.error('Password Reset Email Error:', emailError.message);

            return res.status(500).json({
                message: 'Unable to send password reset email. Please try again.'
            });
        }

        res.status(200).json({
            message: successMessage
        });

    } catch (error) {
        console.error('Forgot Password Error:', error);

        res.status(500).json({
            message: 'Password reset request failed'
        });
    }
};


// ================= VERIFY PASSWORD RESET OTP =================
exports.verifyResetOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: 'Email and OTP are required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select(
            '+passwordResetOTP +passwordResetOTPExpiry +passwordResetVerified'
        );

        if (!user) {
            return res.status(400).json({
                message: 'Invalid or expired OTP'
            });
        }

        if (
            !user.passwordResetOTP ||
            !user.passwordResetOTPExpiry ||
            user.passwordResetExpiry
        ) {
            return res.status(400).json({
                message: 'No active password reset OTP found.'
            });
        }

        if (user.passwordResetOTPExpiry < new Date()) {
            return res.status(400).json({
                message: 'OTP has expired. Please request a new one.'
            });
        }

        if (hashOTP(otp.toString()) !== user.passwordResetOTP) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        // OTP is verified. Keep the expiry as a short-lived
        // authorization window for setting the new password.
        user.passwordResetVerified = true;
        user.passwordResetOTP = undefined;
        user.passwordResetOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);

        await user.save();

        res.status(200).json({
            message: 'OTP verified successfully. You can now reset your password.'
        });

    } catch (error) {
        console.error('Verify Reset OTP Error:', error);

        res.status(500).json({
            message: 'OTP verification failed'
        });
    }
};


// ================= RESEND PASSWORD RESET OTP =================
exports.resendResetOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Email is required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        const successMessage =
            'If an account exists with this email, a new password reset OTP has been sent.';

        if (!user || user.isEmailVerified === false) {
            return res.status(200).json({
                message: successMessage
            });
        }

        const otp = generateOTP();

        user.passwordResetOTP = hashOTP(otp);
        user.passwordResetOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
        user.passwordResetVerified = false;

        await user.save();

        try {
            await sendEmail(
                user.email,
                'Your New Beautiva Password Reset OTP',
                `
                <div style="font-family: Arial; padding: 25px;">
                    <h2 style="color: #e91e63;">Beautiva Password Reset</h2>
                    <p>Your new password reset OTP is:</p>
                    <h1 style="color: #e91e63; letter-spacing: 8px;">${otp}</h1>
                    <p>This OTP expires in 10 minutes.</p>
                </div>
                `
            );
        } catch (emailError) {
            user.passwordResetOTP = undefined;
            user.passwordResetOTPExpiry = undefined;
            user.passwordResetVerified = false;

            await user.save();

            throw emailError;
        }

        res.status(200).json({
            message: successMessage
        });

    } catch (error) {
        console.error('Resend Password Reset OTP Error:', error);

        res.status(500).json({
            message: 'Unable to resend password reset OTP'
        });
    }
};


// ================= RESET PASSWORD =================
exports.resetPassword = async (req, res) => {
    try {
        const { email, newPassword, confirmPassword } = req.body;

        if (!email || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: 'Passwords do not match'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select(
            '+passwordResetOTP +passwordResetOTPExpiry +passwordResetVerified'
        );

        if (!user) {
            return res.status(400).json({
                message: 'Invalid password reset request'
            });
        }

        if (
            !user.passwordResetVerified ||
            !user.passwordResetOTPExpiry ||
            user.passwordResetOTPExpiry < new Date()
        ) {
            return res.status(400).json({
                message: 'Please verify your OTP again before resetting your password.'
            });
        }

        // The User model's pre-save hook hashes this password.
        user.password = newPassword;

        // Clear password reset information after successful reset.
        user.passwordResetOTP = undefined;
        user.passwordResetOTPExpiry = undefined;
        user.passwordResetVerified = false;

        await user.save();

        res.status(200).json({
            message: 'Password reset successfully. You can now log in with your new password.'
        });

    } catch (error) {
        console.error('Reset Password Error:', error);

        res.status(500).json({
            message: 'Unable to reset password'
        });
    }
};


// ================= LOGIN USER =================
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        if (user.isEmailVerified === false) {
            return res.status(403).json({
                message: 'Please verify your email before logging in.',
                verificationRequired: true,
                email: user.email
            });
        }

        const token = generateToken(user._id);

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                _id: user._id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                mobile: user.mobile,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login Error:', error);

        res.status(500).json({
            message: 'Login failed'
        });
    }
};


// ================= GET USER PROFILE =================
exports.getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'User profile fetched successfully',
            user
        });

    } catch (error) {
        console.error('Get Profile Error:', error);

        res.status(500).json({
            message: 'Failed to fetch user profile'
        });
    }
};


// ================= GET ALL CUSTOMERS =================
exports.getAllCustomers = async (req, res) => {
    try {
        const customers = await User.find({ role: 'user' })
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: customers.length,
            customers
        });

    } catch (error) {
        console.error('Get All Customers Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch customers.',
            error: error.message
        });
    }
};