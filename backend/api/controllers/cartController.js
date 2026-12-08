const mongoose = require('mongoose');

const Cart = require('../models/cart');
const Product = require('../models/Product');
const User = require('../models/user');


// ADD TO CART
exports.addToCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId, quantity } = req.body;

        const qty = quantity === undefined ? 1 : Number(quantity);

        if (
            !productId ||
            !mongoose.isValidObjectId(productId) ||
            !Number.isInteger(qty) ||
            qty < 1
        ) {
            return res.status(400).json({
                message: 'Valid productId and quantity are required'
            });
        }

        const userExists = await User.findById(userId);

        if (!userExists) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const product = await Product.findById(productId);

        if (!product || !product.isActive) {
            return res.status(404).json({
                message: 'Product not found or unavailable'
            });
        }

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = new Cart({
                user: userId,
                items: []
            });
        }

        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        const newQuantity = existingItem
            ? existingItem.quantity + qty
            : qty;

        if (newQuantity > product.stock) {
            return res.status(400).json({
                message: 'Insufficient product stock',
                availableStock: product.stock
            });
        }

        if (existingItem) {
            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({
                product: productId,
                quantity: qty
            });
        }

        await cart.save();
        await cart.populate('items.product');

        res.status(200).json({
            message: 'Product added to cart successfully',
            cart
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET LOGGED-IN USER'S CART
exports.getCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await Cart.findOne({ user: userId })
            .populate('items.product')
            .populate('user', 'first_name last_name email');

        // Return an empty cart instead of 404
        if (!cart) {
            return res.status(200).json({
                message: 'Cart is empty',
                cart: {
                    items: []
                }
            });
        }

        res.status(200).json({
            message: 'Cart fetched successfully',
            cart
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// UPDATE CART QUANTITY
exports.updateCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;
        const quantity = Number(req.body.quantity);

        if (
            !mongoose.isValidObjectId(productId) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                message: 'Valid productId and positive quantity are required'
            });
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                message: 'Cart not found'
            });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                message: 'Product not found in cart'
            });
        }

        const product = await Product.findById(productId);

        if (!product || !product.isActive) {
            return res.status(404).json({
                message: 'Product unavailable'
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                message: 'Insufficient stock',
                availableStock: product.stock
            });
        }

        item.quantity = quantity;

        await cart.save();
        await cart.populate('items.product');

        res.status(200).json({
            message: 'Cart updated successfully',
            cart
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// REMOVE PRODUCT FROM CART
exports.removeFromCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                message: 'Cart not found'
            });
        }

        const originalLength = cart.items.length;

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        if (cart.items.length === originalLength) {
            return res.status(404).json({
                message: 'Product not found in cart'
            });
        }

        await cart.save();
        await cart.populate('items.product');

        res.status(200).json({
            message: 'Product removed from cart successfully',
            cart
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// CLEAR CART
exports.clearCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await Cart.findOne({ user: userId });

        // If the cart was already deleted after order placement,
        // return success with an empty cart.
        if (!cart) {
            return res.status(200).json({
                message: 'Cart is already empty',
                cart: {
                    items: []
                }
            });
        }

        cart.items = [];

        await cart.save();

        res.status(200).json({
            message: 'Cart cleared successfully',
            cart
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};