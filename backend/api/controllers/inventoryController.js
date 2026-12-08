const mongoose = require('mongoose');

const Product = require('../models/product');
const InventoryTransaction = require('../models/inventorytransaction');

const LOW_STOCK_LIMIT = 10;


// ==========================================
// INVENTORY OVERVIEW
// ==========================================

exports.getInventoryOverview = async (req, res) => {

    try {

        const totalProducts = await Product.countDocuments();

        const outOfStock = await Product.countDocuments({
            stock: 0
        });

        const lowStock = await Product.countDocuments({
            stock: { $gt: 0, $lte: LOW_STOCK_LIMIT }
        });

        const stockResult = await Product.aggregate([
            {
                $group: {
                    _id: null,
                    totalStock: { $sum: '$stock' }
                }
            }
        ]);

        const totalStock = stockResult[0]?.totalStock || 0;

        res.status(200).json({

            success: true,

            overview: {
                totalProducts,
                totalStock,
                lowStock,
                outOfStock
            }

        });

    } catch (error) {

        console.error('Inventory overview error:', error);

        res.status(500).json({
            message: 'Unable to fetch inventory overview'
        });

    }

};


// ==========================================
// GET ALL INVENTORY PRODUCTS
// ==========================================

exports.getInventoryProducts = async (req, res) => {

    try {

        const { search, status } = req.query;

        const filter = {};

        // SEARCH BY PRODUCT NAME OR BRAND
        if (search) {

            filter.$or = [
                {
                    product_name: {
                        $regex: search,
                        $options: 'i'
                    }
                },
                {
                    brand: {
                        $regex: search,
                        $options: 'i'
                    }
                }
            ];

        }

        // STOCK STATUS FILTER
        if (status === 'low') {

            filter.stock = {
                $gt: 0,
                $lte: LOW_STOCK_LIMIT
            };

        } else if (status === 'out') {

            filter.stock = 0;

        } else if (status === 'available') {

            filter.stock = {
                $gt: LOW_STOCK_LIMIT
            };

        }

        const products = await Product.find(filter)
            .populate('category', 'category_name')
            .sort({ stock: 1 });

        res.status(200).json({

            success: true,
            count: products.length,
            products

        });

    } catch (error) {

        console.error('Inventory products error:', error);

        res.status(500).json({
            message: 'Unable to fetch inventory products'
        });

    }

};


// ==========================================
// ADJUST PRODUCT STOCK
// ==========================================

exports.adjustStock = async (req, res) => {

    try {

        const { productId } = req.params;

        const { action, quantity, note } = req.body;

        const adjustmentQuantity = Number(quantity);

        // VALIDATION
        if (!mongoose.Types.ObjectId.isValid(productId)) {

            return res.status(400).json({
                message: 'Invalid product ID'
            });

        }

        if (!['ADD', 'REMOVE'].includes(action)) {

            return res.status(400).json({
                message: 'Action must be ADD or REMOVE'
            });

        }

        if (
            !Number.isSafeInteger(adjustmentQuantity) ||
            adjustmentQuantity <= 0
        ) {

            return res.status(400).json({
                message: 'Quantity must be a positive whole number'
            });

        }

        // ATOMIC STOCK UPDATE
        const filter = {
            _id: productId
        };

        if (action === 'REMOVE') {

            filter.stock = {
                $gte: adjustmentQuantity
            };

        }

        const product = await Product.findOneAndUpdate(

            filter,

            {
                $inc: {
                    stock: action === 'ADD'
                        ? adjustmentQuantity
                        : -adjustmentQuantity
                }

            },

            {
                new: false,
                runValidators: true
            }

        );

        if (!product) {

            const productExists = await Product.exists({
                _id: productId
            });

            if (!productExists) {

                return res.status(404).json({
                    message: 'Product not found'
                });

            }

            return res.status(400).json({
                message: 'Insufficient stock. Stock cannot become negative.'
            });

        }

        const previousStock = product.stock;

        const newStock = action === 'ADD'
            ? previousStock + adjustmentQuantity
            : previousStock - adjustmentQuantity;

        // SAVE INVENTORY HISTORY
        const transaction = await InventoryTransaction.create({

            product: product._id,

            type: action,

            quantity: adjustmentQuantity,

            previousStock,

            newStock,

            note: note || '',

            adjustedBy: req.user?.id

        });

        res.status(200).json({

            success: true,

            message: 'Stock updated successfully',

            productId: product._id,

            productName: product.product_name,

            previousStock,

            newStock,

            transaction

        });

    } catch (error) {

        console.error('Stock adjustment error:', error);

        res.status(500).json({
            message: 'Unable to update stock'
        });

    }

};


// ==========================================
// GET PRODUCT STOCK HISTORY
// ==========================================

exports.getStockHistory = async (req, res) => {

    try {

        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {

            return res.status(400).json({
                message: 'Invalid product ID'
            });

        }

        const product = await Product.findById(productId);

        if (!product) {

            return res.status(404).json({
                message: 'Product not found'
            });

        }

        const history = await InventoryTransaction.find({
            product: productId
        })
            .populate('adjustedBy', 'first_name last_name')
            .sort({ createdAt: -1 });

        res.status(200).json({

            success: true,

            product: {
                _id: product._id,
                product_name: product.product_name,
                currentStock: product.stock
            },

            count: history.length,
            history

        });

    } catch (error) {

        console.error('Stock history error:', error);

        res.status(500).json({
            message: 'Unable to fetch stock history'
        });

    }

};