const Category = require('../models/Category');
const cloudinary = require('../config/cloudinary');

// UPLOAD IMAGE TO CLOUDINARY
const uploadToCloudinary = (fileBuffer) => {

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'beautiva/categories',
                resource_type: 'image'
            },
            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve(result);

            }
        );

        stream.end(fileBuffer);

    });

};


// DELETE IMAGE FROM CLOUDINARY
const deleteCloudinaryImage = async (publicId) => {

    if (!publicId) return;

    try {

        await cloudinary.uploader.destroy(publicId);

    } catch (error) {

        console.error('Cloudinary Delete Error:', error.message);

    }

};


// UPLOAD MULTIPLE IMAGES
const uploadMultipleImages = async (files) => {

    const uploadedImages = [];

    try {

        for (const file of files || []) {

            const result = await uploadToCloudinary(file.buffer);

            uploadedImages.push({
                url: result.secure_url,
                publicId: result.public_id
            });

        }

        return uploadedImages;

    } catch (error) {

        // CLEAN UP IF ANY UPLOAD FAILS
        for (const image of uploadedImages) {
            await deleteCloudinaryImage(image.publicId);
        }

        throw error;

    }

};


// CREATE CATEGORY
exports.createCategory = async (req, res) => {

    let uploadedImages = [];

    try {

        const { category_name, description } = req.body;

        if (!category_name || !description) {

            return res.status(400).json({
                success: false,
                message: 'Category name and description are required'
            });

        }

        const existingCategory = await Category.findOne({
            category_name: category_name.trim()
        });

        if (existingCategory) {

            return res.status(400).json({
                success: false,
                message: 'Category already exists'
            });

        }

        uploadedImages = await uploadMultipleImages(req.files);

        const category = await Category.create({

            category_name: category_name.trim(),
            description: description.trim(),

            images: uploadedImages,

            // FIRST IMAGE ALSO USED AS LEGACY IMAGE
            image: uploadedImages[0]?.url || '',
            imagePublicId: uploadedImages[0]?.publicId || '',

            isActive: req.body.isActive === undefined
                ? true
                : req.body.isActive === true ||
                  req.body.isActive === 'true'

        });

        res.status(201).json({

            success: true,
            message: 'Category created successfully',
            data: category

        });

    } catch (error) {

        for (const image of uploadedImages) {
            await deleteCloudinaryImage(image.publicId);
        }

        console.error('Create Category Error:', error);

        res.status(400).json({

            success: false,
            message: error.code === 11000
                ? 'Category already exists'
                : error.message

        });

    }

};


// GET ALL CATEGORIES
exports.getCategories = async (req, res) => {

    try {

        const categories = await Category.find().sort({
            createdAt: -1
        });

        res.status(200).json({

            success: true,
            data: categories

        });

    } catch (error) {

        res.status(500).json({

            success: false,
            message: error.message

        });

    }

};


// UPDATE CATEGORY
exports.updateCategory = async (req, res) => {

    let uploadedImages = [];

    try {

        const { id } = req.params;

        const category = await Category.findById(id);

        if (!category) {

            return res.status(404).json({

                success: false,
                message: 'Category not found'

            });

        }

        const { category_name, description, isActive } = req.body;

        if (category_name !== undefined) {

            const trimmedName = category_name.trim();

            const existingCategory = await Category.findOne({

                category_name: trimmedName,
                _id: { $ne: id }

            });

            if (existingCategory) {

                return res.status(400).json({

                    success: false,
                    message: 'Category name already exists'

                });

            }

            category.category_name = trimmedName;

        }

        if (description !== undefined) {
            category.description = description.trim();
        }

        if (isActive !== undefined) {

            category.isActive =
                isActive === true || isActive === 'true';

        }

        // UPLOAD NEW IMAGES
        uploadedImages = await uploadMultipleImages(req.files);

        // PRESERVE OLD IMAGES AND APPEND NEW ONES
        if (uploadedImages.length > 0) {

            const existingImages = category.images || [];

            // MIGRATE OLD SINGLE IMAGE IF NECESSARY
            if (
                existingImages.length === 0 &&
                category.image
            ) {

                existingImages.push({

                    url: category.image,
                    publicId: category.imagePublicId || ''

                });

            }

            category.images = [
                ...existingImages,
                ...uploadedImages
            ];

            // KEEP FIRST IMAGE AS LEGACY IMAGE
            category.image = category.images[0].url;
            category.imagePublicId =
                category.images[0].publicId || '';

        }

        await category.save();

        res.status(200).json({

            success: true,
            message: 'Category updated successfully',
            data: category

        });

    } catch (error) {

        for (const image of uploadedImages) {
            await deleteCloudinaryImage(image.publicId);
        }

        console.error('Update Category Error:', error);

        res.status(400).json({

            success: false,
            message: error.code === 11000
                ? 'Category name already exists'
                : error.message

        });

    }

};


// DELETE CATEGORY
exports.deleteCategory = async (req, res) => {

    try {

        const { id } = req.params;

        const category = await Category.findById(id);

        if (!category) {

            return res.status(404).json({

                success: false,
                message: 'Category not found'

            });

        }

        // COLLECT ALL CATEGORY IMAGE PUBLIC IDS
        const publicIds = new Set();

        if (category.imagePublicId) {
            publicIds.add(category.imagePublicId);
        }

        (category.images || []).forEach(image => {

            if (image.publicId) {
                publicIds.add(image.publicId);
            }

        });

        await Category.findByIdAndDelete(id);

        // DELETE ALL ASSOCIATED CLOUDINARY IMAGES
        for (const publicId of publicIds) {
            await deleteCloudinaryImage(publicId);
        }

        res.status(200).json({

            success: true,
            message: 'Category deleted successfully'

        });

    } catch (error) {

        console.error('Delete Category Error:', error);

        res.status(400).json({

            success: false,
            message: error.message

        });

    }

};