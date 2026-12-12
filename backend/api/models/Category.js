const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({

    category_name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    // OLD SINGLE IMAGE (KEPT FOR BACKWARD COMPATIBILITY)
    image: {
        type: String,
        default: ''
    },

    imagePublicId: {
        type: String,
        default: ''
    },

    // NEW MULTIPLE CATEGORY IMAGES
    images: [
        {
            url: {
                type: String,
                required: true
            },
            publicId: {
                type: String,
                default: ''
            }
        }
    ],

    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.models.Category ||
    mongoose.model('Category', categorySchema);