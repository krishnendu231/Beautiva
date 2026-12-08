const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({

    first_name: {
        type: String,
        required: true,
        trim: true
    },

    last_name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        minlength: 6
    },

    mobile: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },

    // Email verification
    isEmailVerified: {
        type: Boolean,
        default: false
    },

    emailVerificationOTP: {
        type: String,
        select: false
    },

    emailVerificationOTPExpiry: {
        type: Date,
        select: false
    },

    // Password reset
    passwordResetOTP: {
        type: String,
        select: false
    },

    passwordResetOTPExpiry: {
        type: Date,
        select: false
    },

    passwordResetVerified: {
        type: Boolean,
        default: false,
        select: false
    }

}, { timestamps: true });


// HASH PASSWORD BEFORE SAVING
userSchema.pre('save', async function () {

    if (!this.isModified('password')) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 10);

});


// COMPARE PASSWORD
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};


const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;