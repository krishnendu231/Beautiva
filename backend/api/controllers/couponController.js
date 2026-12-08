const Coupon = require('../models/coupon');

// CREATE COUPON
const createCoupon = async (req, res) => {
    try {
        const {
            code,
            description,
            discountType,
            discountValue,
            minOrderAmount,
            maxDiscount,
            expiryDate,
            usageLimit
        } = req.body;

        if (!code || !discountType || !discountValue || !expiryDate) {
            return res.status(400).json({
                message: 'Required coupon fields are missing'
            });
        }

        if (discountType === 'Percentage' && discountValue > 100) {
            return res.status(400).json({
                message: 'Percentage discount cannot exceed 100'
            });
        }

        const existingCoupon = await Coupon.findOne({
            code: code.trim().toUpperCase()
        });

        if (existingCoupon) {
            return res.status(400).json({
                message: 'Coupon code already exists'
            });
        }

        const coupon = await Coupon.create({
            code,
            description,
            discountType,
            discountValue,
            minOrderAmount,
            maxDiscount,
            expiryDate,
            usageLimit
        });

        res.status(201).json({
            message: 'Coupon created successfully',
            coupon
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL COUPONS
const getCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });

        res.status(200).json({
            count: coupons.length,
            coupons
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// VALIDATE COUPON
const validateCoupon = async (req, res) => {
    try {
        const { code, orderAmount } = req.body;

        if (!code || orderAmount === undefined) {
            return res.status(400).json({
                message: 'Coupon code and order amount are required'
            });
        }

        const amount = Number(orderAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                message: 'Please provide a valid order amount'
            });
        }

        const coupon = await Coupon.findOne({
            code: code.trim().toUpperCase()
        });

        if (!coupon || !coupon.isActive) {
            return res.status(404).json({
                message: 'Invalid or inactive coupon'
            });
        }

        if (new Date(coupon.expiryDate) < new Date()) {
            return res.status(400).json({
                message: 'This coupon has expired'
            });
        }

        if (coupon.usedCount >= coupon.usageLimit) {
            return res.status(400).json({
                message: 'Coupon usage limit has been reached'
            });
        }

        if (amount < coupon.minOrderAmount) {
            return res.status(400).json({
                message: `Minimum order amount is ₹${coupon.minOrderAmount}`
            });
        }

        let discount = 0;

        if (coupon.discountType === 'Percentage') {
            discount = amount * coupon.discountValue / 100;

            if (coupon.maxDiscount !== null) {
                discount = Math.min(discount, coupon.maxDiscount);
            }
        } else {
            discount = coupon.discountValue;
        }

        discount = Math.min(discount, amount);
        discount = Number(discount.toFixed(2));

        const finalAmount = Number((amount - discount).toFixed(2));

        res.status(200).json({
            message: 'Coupon applied successfully',
            couponCode: coupon.code,
            discount,
            originalAmount: amount,
            finalAmount
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// DELETE COUPON
const deleteCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndDelete(req.params.id);

        if (!coupon) {
            return res.status(404).json({
                message: 'Coupon not found'
            });
        }

        res.status(200).json({
            message: 'Coupon deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createCoupon,
    getCoupons,
    validateCoupon,
    deleteCoupon
};