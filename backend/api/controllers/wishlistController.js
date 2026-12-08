const mongoose = require('mongoose');

const Wishlist = require('../models/wishlist');
const User = require('../models/user');
const Product = require('../models/Product');

// 1. ADD PRODUCT TO WISHLIST
const addToWishlist = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.body;

        if (!productId || !mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                message: 'Valid Product ID is required'
            });
        }

        const user = await User.findById(userId);
        const product = await Product.findById(productId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (!product || product.isActive === false) {
            return res.status(404).json({
                message: 'Product not found or unavailable'
            });
        }

        let wishlist = await Wishlist.findOne({ user: userId });

        if (!wishlist) {
            wishlist = new Wishlist({
                user: userId,
                products: [productId]
            });
        } else {

            const alreadyExists = wishlist.products.some(
                id => id.toString() === productId
            );

            if (alreadyExists) {
                return res.status(400).json({
                    message: 'Product already exists in wishlist'
                });
            }

            wishlist.products.push(productId);
        }

        await wishlist.save();
        await wishlist.populate('products');

        res.status(201).json({
            message: 'Product added to wishlist successfully',
            wishlist
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 2. GET WISHLIST
const getWishlist = async (req, res) => {
    try {
        const userId = req.user.id;

        const wishlist = await Wishlist.findOne({ user: userId })
            .populate('user', 'first_name last_name email')
            .populate('products');

        if (!wishlist) {
            return res.status(200).json({
                message: 'Wishlist is empty',
                wishlist: null
            });
        }

        res.status(200).json({
            message: 'Wishlist fetched successfully',
            wishlist
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 3. REMOVE PRODUCT FROM WISHLIST
const removeFromWishlist = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                message: 'Invalid Product ID'
            });
        }

        const wishlist = await Wishlist.findOne({ user: userId });

        if (!wishlist) {
            return res.status(404).json({
                message: 'Wishlist not found'
            });
        }

        const productExists = wishlist.products.some(
            id => id.toString() === productId
        );

        if (!productExists) {
            return res.status(404).json({
                message: 'Product not found in wishlist'
            });
        }

        wishlist.products = wishlist.products.filter(
            id => id.toString() !== productId
        );

        await wishlist.save();
        await wishlist.populate('products');

        res.status(200).json({
            message: 'Product removed from wishlist',
            wishlist
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 4. CLEAR WISHLIST
const clearWishlist = async (req, res) => {
    try {
        const userId = req.user.id;

        const wishlist = await Wishlist.findOne({ user: userId });

        if (!wishlist) {
            return res.status(404).json({
                message: 'Wishlist not found'
            });
        }

        wishlist.products = [];

        await wishlist.save();

        res.status(200).json({
            message: 'Wishlist cleared successfully',
            wishlist
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
    clearWishlist
};
