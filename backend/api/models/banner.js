const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        subtitle: {
            type: String,
            trim: true,
            default: ''
        },

        description: {
            type: String,
            trim: true,
            default: ''
        },

        image: {
            type: String,
            required: true
        },

        buttonText: {
            type: String,
            trim: true,
            default: 'Shop Now'
        },

        buttonLink: {
            type: String,
            trim: true,
            default: '/products'
        },

        isActive: {
            type: Boolean,
            default: true
        },

        displayOrder: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Banner', bannerSchema);