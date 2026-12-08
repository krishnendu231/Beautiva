const mongoose = require('mongoose');

const brandSchema = new mongoose.Schema(
    {
        brand_name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        logo: {
            type: String,
            default: ''
        },

        logoPublicId: {
            type: String,
            default: ''
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports =
    mongoose.models.Brand || mongoose.model('Brand', brandSchema);