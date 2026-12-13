const Product = require('../models/product');
const Category = require('../models/Category');
const cloudinary = require('../config/cloudinary');

// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'beautiva/products',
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


// Delete image from Cloudinary
const deleteCloudinaryImage = async (publicId) => {

    if (!publicId) return;

    await cloudinary.uploader.destroy(publicId);

};


// CREATE PRODUCT
exports.createProduct = async (req, res) => {

    let uploadedImage;

    try {

        const {
            product_name,
            description,
            brand,
            price,
            discount,
            stock,
            category,
            image,
            isActive
        } = req.body;

        if (
            !product_name ||
            !description ||
            !brand ||
            price === undefined ||
            stock === undefined ||
            !category
        ) {

            return res.status(400).json({
                message: 'All required fields must be provided'
            });

        }

        const categoryExists = await Category.findById(category);

        if (!categoryExists) {

            return res.status(404).json({
                message: 'Category not found'
            });

        }

        let imageUrl = image || '';
        let imagePublicId = '';

        // Upload selected image
        if (req.file) {

            uploadedImage = await uploadToCloudinary(req.file.buffer);

            imageUrl = uploadedImage.secure_url;
            imagePublicId = uploadedImage.public_id;

        }

        const product = await Product.create({

            product_name,
            description,
            brand,
            price,
            discount,
            stock,
            category,
            image: imageUrl,
            imagePublicId,
            isActive: isActive === undefined ? true : isActive

        });

        res.status(201).json({

            message: 'Product created successfully',
            product

        });

    } catch (error) {

        // Clean up uploaded image if database creation fails
        if (uploadedImage?.public_id) {

            try {
                await deleteCloudinaryImage(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error('Cloudinary cleanup error:', cleanupError);
            }

        }

        console.error('Create product error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};


// GET ALL PRODUCTS
exports.getProducts = async (req, res) => {

    try {

        const { search, category } = req.query;

        const filter = {};

        if (search) {

            filter.product_name = {
                $regex: search,
                $options: 'i'
            };

        }

        if (category) {
            filter.category = category;
        }

        const products = await Product.find(filter)
            .populate('category', 'category_name')
            .sort({ createdAt: -1 });

        res.status(200).json({

            count: products.length,
            products

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// GET SINGLE PRODUCT
exports.getProductById = async (req, res) => {

    try {

        const product = await Product.findById(req.params.id)
            .populate('category', 'category_name');

        if (!product) {

            return res.status(404).json({
                message: 'Product not found'
            });

        }

        res.status(200).json(product);

    } catch (error) {

        res.status(400).json({
            message: 'Invalid product ID'
        });

    }

};


// UPDATE PRODUCT
exports.updateProduct = async (req, res) => {

    let uploadedImage;

    try {

        const product = await Product.findById(req.params.id);

        if (!product) {

            return res.status(404).json({
                message: 'Product not found'
            });

        }

        const allowedFields = [
            'product_name',
            'description',
            'brand',
            'price',
            'discount',
            'stock',
            'category',
            'isActive'
        ];

        allowedFields.forEach(field => {

            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }

        });

        if (req.body.category !== undefined) {

            const categoryExists = await Category.findById(req.body.category);

            if (!categoryExists) {

                return res.status(404).json({
                    message: 'Category not found'
                });

            }

        }

        const oldImagePublicId = product.imagePublicId;

        // Upload replacement image
        if (req.file) {

            uploadedImage = await uploadToCloudinary(req.file.buffer);

            product.image = uploadedImage.secure_url;
            product.imagePublicId = uploadedImage.public_id;

   } else if (req.body.image !== undefined) {

    if (req.body.image !== product.image) {
        product.image = req.body.image;
        product.imagePublicId = '';
    }

}

        await product.save();

        // Delete previous Cloudinary image only after successful save
        if (
            uploadedImage &&
            oldImagePublicId &&
            oldImagePublicId !== uploadedImage.public_id
        ) {

            try {
                await deleteCloudinaryImage(oldImagePublicId);
            } catch (cleanupError) {
                console.error('Old image deletion error:', cleanupError);
            }

        }

        res.status(200).json({

            message: 'Product updated successfully',
            product

        });

    } catch (error) {

        // Remove newly uploaded image if update fails
        if (uploadedImage?.public_id) {

            try {
                await deleteCloudinaryImage(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error('Cloudinary cleanup error:', cleanupError);
            }

        }

        console.error('Update product error:', error);

        res.status(400).json({
            message: error.message
        });

    }

};


// DELETE PRODUCT
exports.deleteProduct = async (req, res) => {

    try {

        const product = await Product.findById(req.params.id);

        if (!product) {

            return res.status(404).json({
                message: 'Product not found'
            });

        }

        const imagePublicId = product.imagePublicId;

        await Product.findByIdAndDelete(req.params.id);

        // Delete associated Cloudinary image
        if (imagePublicId) {

            try {
                await deleteCloudinaryImage(imagePublicId);
            } catch (cloudinaryError) {
                console.error('Cloudinary deletion error:', cloudinaryError);
            }

        }

        res.status(200).json({
            message: 'Product deleted successfully'
        });

    } catch (error) {

        console.error('Delete product error:', error);

        res.status(400).json({
            message: 'Unable to delete product'
        });

    }

};