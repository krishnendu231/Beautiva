const mongoose = require('mongoose');
const Banner = require('../models/banner');

// =====================================
// 1. CREATE BANNER (ADMIN)
// =====================================
exports.createBanner = async (req, res) => {
    try {
        const {
            title,
            subtitle,
            description,
            image,
            buttonText,
            buttonLink,
            isActive,
            displayOrder
        } = req.body;

        if (!title?.trim() || !image?.trim()) {
            return res.status(400).json({
                message: 'Banner title and image are required.'
            });
        }

        const banner = await Banner.create({
            title: title.trim(),
            subtitle,
            description,
            image: image.trim(),
            buttonText,
            buttonLink,
            isActive: isActive ?? true,
            displayOrder: Number(displayOrder) || 0
        });

        res.status(201).json({
            message: 'Banner created successfully.',
            banner
        });

    } catch (error) {
        console.error('Create Banner Error:', error);

        res.status(500).json({
            message: 'Failed to create banner.',
            error: error.message
        });
    }
};


// =====================================
// 2. GET ALL BANNERS (ADMIN)
// =====================================
exports.getAllBanners = async (req, res) => {
    try {
        const banners = await Banner.find()
            .sort({ displayOrder: 1, createdAt: -1 });

        res.status(200).json({
            message: 'Banners fetched successfully.',
            count: banners.length,
            banners
        });

    } catch (error) {
        console.error('Get All Banners Error:', error);

        res.status(500).json({
            message: 'Failed to fetch banners.'
        });
    }
};


// =====================================
// 3. GET ACTIVE BANNERS (CUSTOMER)
// =====================================
exports.getActiveBanners = async (req, res) => {
    try {
        const banners = await Banner.find({
            isActive: true
        }).sort({
            displayOrder: 1,
            createdAt: -1
        });

        res.status(200).json({
            message: 'Active banners fetched successfully.',
            count: banners.length,
            banners
        });

    } catch (error) {
        console.error('Get Active Banners Error:', error);

        res.status(500).json({
            message: 'Failed to fetch active banners.'
        });
    }
};


// =====================================
// 4. GET SINGLE BANNER (ADMIN)
// =====================================
exports.getBannerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid banner ID.'
            });
        }

        const banner = await Banner.findById(id);

        if (!banner) {
            return res.status(404).json({
                message: 'Banner not found.'
            });
        }

        res.status(200).json({
            message: 'Banner fetched successfully.',
            banner
        });

    } catch (error) {
        console.error('Get Banner Error:', error);

        res.status(500).json({
            message: 'Failed to fetch banner.'
        });
    }
};


// =====================================
// 5. UPDATE BANNER (ADMIN)
// =====================================
exports.updateBanner = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid banner ID.'
            });
        }

        const allowedFields = [
            'title',
            'subtitle',
            'description',
            'image',
            'buttonText',
            'buttonLink',
            'isActive',
            'displayOrder'
        ];

        const updateData = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (
            updateData.title !== undefined &&
            !updateData.title.trim()
        ) {
            return res.status(400).json({
                message: 'Banner title cannot be empty.'
            });
        }

        if (
            updateData.image !== undefined &&
            !updateData.image.trim()
        ) {
            return res.status(400).json({
                message: 'Banner image cannot be empty.'
            });
        }

        if (updateData.displayOrder !== undefined) {
            const order = Number(updateData.displayOrder);

            if (!Number.isFinite(order)) {
                return res.status(400).json({
                    message: 'Display order must be a valid number.'
                });
            }

            updateData.displayOrder = order;
        }

        const banner = await Banner.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!banner) {
            return res.status(404).json({
                message: 'Banner not found.'
            });
        }

        res.status(200).json({
            message: 'Banner updated successfully.',
            banner
        });

    } catch (error) {
        console.error('Update Banner Error:', error);

        res.status(500).json({
            message: 'Failed to update banner.',
            error: error.message
        });
    }
};


// =====================================
// 6. DELETE BANNER (ADMIN)
// =====================================
exports.deleteBanner = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid banner ID.'
            });
        }

        const banner = await Banner.findByIdAndDelete(id);

        if (!banner) {
            return res.status(404).json({
                message: 'Banner not found.'
            });
        }

        res.status(200).json({
            message: 'Banner deleted successfully.',
            banner
        });

    } catch (error) {
        console.error('Delete Banner Error:', error);

        res.status(500).json({
            message: 'Failed to delete banner.'
        });
    }
};


// =====================================
// 7. TOGGLE BANNER STATUS (ADMIN)
// =====================================
exports.toggleBannerStatus = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid banner ID.'
            });
        }

        const banner = await Banner.findById(id);

        if (!banner) {
            return res.status(404).json({
                message: 'Banner not found.'
            });
        }

        banner.isActive = !banner.isActive;

        await banner.save();

        res.status(200).json({
            message: `Banner ${banner.isActive ? 'activated' : 'deactivated'} successfully.`,
            banner
        });

    } catch (error) {
        console.error('Toggle Banner Status Error:', error);

        res.status(500).json({
            message: 'Failed to change banner status.'
        });
    }
}