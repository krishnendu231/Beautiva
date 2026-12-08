const Brand = require('../models/brand');
const cloudinary = require('../config/cloudinary');

// UPLOAD IMAGE TO CLOUDINARY
const uploadToCloudinary = (fileBuffer) => {

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'beautiva/brands',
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

        console.error('Cloudinary deletion error:', error.message);

    }

};

// ADD BRAND
const addBrand = async (req, res) => {

    let uploadedImage = null;

    try {

        const { brand_name, description } = req.body;

        if (!brand_name?.trim() || !description?.trim()) {

            return res.status(400).json({
                message: 'Brand name and description are required'
            });

        }

        const existingBrand = await Brand.findOne({
            brand_name: brand_name.trim()
        });

        if (existingBrand) {

            return res.status(400).json({
                message: 'Brand already exists'
            });

        }

        // UPLOAD LOGO
        if (req.file) {
            uploadedImage = await uploadToCloudinary(req.file.buffer);
        }

        const brand = await Brand.create({

            brand_name: brand_name.trim(),

            description: description.trim(),

            logo: uploadedImage?.secure_url || '',

            logoPublicId: uploadedImage?.public_id || '',

            isActive:
                req.body.isActive === undefined
                    ? true
                    : req.body.isActive === 'true'

        });

        res.status(201).json({
            message: 'Brand added successfully',
            brand
        });

    } catch (error) {

        // CLEAN UP IMAGE IF DATABASE SAVE FAILS
        if (uploadedImage?.public_id) {
            await deleteCloudinaryImage(uploadedImage.public_id);
        }

        console.error('Add brand error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};

// GET ALL BRANDS
const getBrands = async (req, res) => {

    try {

        const brands = await Brand.find().sort({ createdAt: -1 });

        res.status(200).json({
            totalBrands: brands.length,
            brands
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

// GET SINGLE BRAND
const getBrandById = async (req, res) => {

    try {

        const brand = await Brand.findById(req.params.id);

        if (!brand) {

            return res.status(404).json({
                message: 'Brand not found'
            });

        }

        res.status(200).json(brand);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

// UPDATE BRAND
const updateBrand = async (req, res) => {

    let uploadedImage = null;

    try {

        const { brand_name, description, isActive } = req.body;

        const brand = await Brand.findById(req.params.id);

        if (!brand) {

            return res.status(404).json({
                message: 'Brand not found'
            });

        }

        if (brand_name !== undefined) {

            if (!brand_name.trim()) {

                return res.status(400).json({
                    message: 'Brand name cannot be empty'
                });

            }

            const existingBrand = await Brand.findOne({
                brand_name: brand_name.trim(),
                _id: { $ne: brand._id }
            });

            if (existingBrand) {

                return res.status(400).json({
                    message: 'Another brand already uses this name'
                });

            }

            brand.brand_name = brand_name.trim();

        }

        if (description !== undefined) {
            brand.description = description.trim();
        }

        if (isActive !== undefined) {
            brand.isActive = isActive === 'true' || isActive === true;
        }

        // UPLOAD NEW LOGO IF PROVIDED
        if (req.file) {

            uploadedImage = await uploadToCloudinary(req.file.buffer);

            const oldPublicId = brand.logoPublicId;

            brand.logo = uploadedImage.secure_url;
            brand.logoPublicId = uploadedImage.public_id;

            await brand.save();

            // DELETE OLD IMAGE AFTER DATABASE UPDATE
            if (oldPublicId) {
                await deleteCloudinaryImage(oldPublicId);
            }

        } else {

            await brand.save();

        }

        res.status(200).json({
            message: 'Brand updated successfully',
            brand
        });

    } catch (error) {

        if (uploadedImage?.public_id) {
            await deleteCloudinaryImage(uploadedImage.public_id);
        }

        console.error('Update brand error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};

// DELETE BRAND
const deleteBrand = async (req, res) => {

    try {

        const brand = await Brand.findById(req.params.id);

        if (!brand) {

            return res.status(404).json({
                message: 'Brand not found'
            });

        }

        const publicId = brand.logoPublicId;

        await Brand.findByIdAndDelete(req.params.id);

        if (publicId) {
            await deleteCloudinaryImage(publicId);
        }

        res.status(200).json({
            message: 'Brand deleted successfully'
        });

    } catch (error) {

        console.error('Delete brand error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};

module.exports = {
    addBrand,
    getBrands,
    getBrandById,
    updateBrand,
    deleteBrand
};