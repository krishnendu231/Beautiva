const mongoose = require('mongoose');

const inventoryTransactionSchema = new mongoose.Schema({

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },

    type: {
        type: String,
        enum: ['ADD', 'REMOVE'],
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    previousStock: {
        type: Number,
        required: true
    },

    newStock: {
        type: Number,
        required: true
    },

    note: {
        type: String,
        default: ''
    },

    adjustedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }

}, { timestamps: true });

module.exports =
    mongoose.models.InventoryTransaction ||
    mongoose.model('InventoryTransaction', inventoryTransactionSchema);