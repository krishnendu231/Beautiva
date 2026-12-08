const mongoose = require('mongoose');
const Review = require('../models/review');
const Product = require('../models/Product');


// ========================================
// 1. ADD REVIEW
// ========================================
exports.addReview = async (req, res) => {
    try {
        const { productId, rating, title, comment } = req.body;
        const userId = req.user.id;

        if (!productId || !rating || !title?.trim() || !comment?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required.'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        const numericRating = Number(rating);

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5.'
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        const existingReview = await Review.findOne({
            user: userId,
            product: productId
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this product.'
            });
        }

        const review = await Review.create({
            user: userId,
            product: productId,
            rating: numericRating,
            title: title.trim(),
            comment: comment.trim()
        });

        const populatedReview = await Review.findById(review._id)
            .populate('user', 'first_name last_name');

        res.status(201).json({
            success: true,
            message: 'Review submitted successfully.',
            review: populatedReview
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this product.'
            });
        }

        console.error('Add Review Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to submit review.'
        });
    }
};


// ========================================
// 2. GET REVIEWS OF A PRODUCT
// ========================================
exports.getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        const reviews = await Review.find({ product: productId })
            .populate('user', 'first_name last_name')
            .sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews
            ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
            : 0;

        res.status(200).json({
            success: true,
            totalReviews,
            averageRating: Number(averageRating.toFixed(1)),
            reviews
        });

    } catch (error) {
        console.error('Get Product Reviews Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch product reviews.'
        });
    }
};


// ========================================
// 3. UPDATE OWN REVIEW
// ========================================
exports.updateReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { rating, title, comment } = req.body;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid review ID.'
            });
        }

        const review = await Review.findOne({
            _id: reviewId,
            user: userId
        });

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found or unauthorized.'
            });
        }

        if (rating !== undefined) {
            const numericRating = Number(rating);

            if (
                !Number.isInteger(numericRating) ||
                numericRating < 1 ||
                numericRating > 5
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Rating must be between 1 and 5.'
                });
            }

            review.rating = numericRating;
        }

        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Review title cannot be empty.'
                });
            }

            review.title = title.trim();
        }

        if (comment !== undefined) {
            if (typeof comment !== 'string' || !comment.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Review comment cannot be empty.'
                });
            }

            review.comment = comment.trim();
        }

        await review.save();

        const updatedReview = await Review.findById(review._id)
            .populate('user', 'first_name last_name');

        res.status(200).json({
            success: true,
            message: 'Review updated successfully.',
            review: updatedReview
        });

    } catch (error) {
        console.error('Update Review Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to update review.'
        });
    }
};


// ========================================
// 4. DELETE OWN REVIEW
// ========================================
exports.deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid review ID.'
            });
        }

        const review = await Review.findOneAndDelete({
            _id: reviewId,
            user: userId
        });

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found or unauthorized.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Review deleted successfully.'
        });

    } catch (error) {
        console.error('Delete Review Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete review.'
        });
    }
};


// ========================================
// 5. GET ALL REVIEWS (ADMIN)
// ========================================
exports.getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('user', 'first_name last_name email')
            .populate('product', 'product_name brand image')
            .sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews
            ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
            : 0;

        res.status(200).json({
            success: true,
            totalReviews,
            averageRating: Number(averageRating.toFixed(1)),
            reviews
        });

    } catch (error) {
        console.error('Get All Reviews Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch all reviews.'
        });
    }
};


// ========================================
// 6. ADMIN DELETE ANY REVIEW
// ========================================
exports.adminDeleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid review ID.'
            });
        }

        const review = await Review.findByIdAndDelete(reviewId);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Review deleted successfully by admin.'
        });

    } catch (error) {
        console.error('Admin Delete Review Error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to delete review.'
        });
    }
};