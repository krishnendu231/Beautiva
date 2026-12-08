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

// CREATE CATEGORY
exports.createCategory = async (req, res) => {

    let uploadedImage = null;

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

        let image = '';
        let imagePublicId = '';

        if (req.file) {

            uploadedImage = await uploadToCloudinary(req.file.buffer);

            image = uploadedImage.secure_url;
            imagePublicId = uploadedImage.public_id;
        }

        const category = await Category.create({

            category_name: category_name.trim(),
            description: description.trim(),
            image,
            imagePublicId,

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

        if (uploadedImage?.public_id) {
            await deleteCloudinaryImage(uploadedImage.public_id);
        }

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

    let uploadedImage = null;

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

        // UPLOAD NEW IMAGE IF PROVIDED
        if (req.file) {

            uploadedImage = await uploadToCloudinary(req.file.buffer);

            const oldPublicId = category.imagePublicId;

            category.image = uploadedImage.secure_url;
            category.imagePublicId = uploadedImage.public_id;

            await category.save();

            // DELETE OLD IMAGE AFTER SUCCESSFUL SAVE
            if (oldPublicId) {
                await deleteCloudinaryImage(oldPublicId);
            }

        } else {

            await category.save();

        }

        res.status(200).json({
            success: true,
            message: 'Category updated successfully',
            data: category
        });

    } catch (error) {

        if (uploadedImage?.public_id) {
            await deleteCloudinaryImage(uploadedImage.public_id);
        }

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

        const publicId = category.imagePublicId;

        await Category.findByIdAndDelete(id);

        if (publicId) {
            await deleteCloudinaryImage(publicId);
        }

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully'
        });

    } catch (error) {

        res.status(400).json({
            success: false,
            message: error.message
        });

    }
};