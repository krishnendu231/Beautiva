import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Star, Trash2, Pencil } from 'lucide-react';

import API from '../api/axios';

import Navbar from '../components/navbar';
import Footer from '../components/footer';
import { useCart } from '../context/cartcontext';
import { useAuth } from '../context/authcontext';

import './productdetails.css';

function ProductDetails() {

    const { id } = useParams();

    const { addToCart } = useCart();
    const { user, isAuthenticated } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [reviewLoading, setReviewLoading] = useState(false);

    const [rating, setRating] = useState(5);
    const [title, setTitle] = useState('');
    const [comment, setComment] = useState('');

    const [editingReview, setEditingReview] = useState(null);
    const [message, setMessage] = useState('');

    const token = localStorage.getItem('token');

    const currentUserId = user?._id || user?.id;

    // FETCH PRODUCT
    useEffect(() => {

        const fetchProduct = async () => {

            try {

                setLoading(true);
                setError('');

                const response = await API.get(
                    `/products/${id}`
                );

                setProduct(response.data.product || response.data);

            } catch (err) {

                console.error('Product fetching error:', err);

                setError('Unable to load product details.');

            } finally {

                setLoading(false);

            }

        };

        fetchProduct();

    }, [id]);


    // FETCH REVIEWS
    const fetchReviews = async () => {

        try {

            const response = await API.get(
                `/reviews/product/${id}`
            );

            setReviews(response.data.reviews || []);
            setAverageRating(response.data.averageRating || 0);
            setTotalReviews(response.data.totalReviews || 0);

        } catch (err) {

            console.error('Fetch Reviews Error:', err);

        }

    };

    useEffect(() => {

        fetchReviews();

    }, [id]);


    // ADD TO CART
    const handleAddToCart = async () => {

        if (!isAuthenticated) {

            alert('Please login before adding products to your cart.');
            return;

        }

        const success = await addToCart(product._id, 1);

        if (success) {

            alert('Product added to your bag!');

        } else {

            alert('Unable to add product. Please try again.');

        }

    };


    // SUBMIT OR UPDATE REVIEW
    const handleReviewSubmit = async (e) => {

        e.preventDefault();

        if (!isAuthenticated || !token) {

            alert('Please login to write a review.');
            return;

        }

        if (!title.trim() || !comment.trim()) {

            setMessage('Please fill in the review title and comment.');
            return;

        }

        try {

            setReviewLoading(true);
            setMessage('');

            const reviewData = {
                rating,
                title,
                comment
            };

            if (editingReview) {

                await API.put(
                    `/reviews/${editingReview._id}`,
                    reviewData
                );

                setMessage('Your review has been updated successfully.');

            } else {

                await API.post(
                    '/reviews/add',
                    {
                        productId: id,
                        ...reviewData
                    }
                );

                setMessage('Your review has been submitted successfully.');

            }

            setRating(5);
            setTitle('');
            setComment('');
            setEditingReview(null);

            await fetchReviews();

        } catch (err) {

            setMessage(
                err.response?.data?.message ||
                'Unable to submit review. Please try again.'
            );

        } finally {

            setReviewLoading(false);

        }

    };


    // EDIT REVIEW
    const handleEditReview = (review) => {

        setEditingReview(review);
        setRating(review.rating);
        setTitle(review.title);
        setComment(review.comment);

        window.scrollTo({
            top: document.querySelector('.review-form-section')?.offsetTop || 0,
            behavior: 'smooth'
        });

    };


    // CANCEL EDIT
    const cancelEdit = () => {

        setEditingReview(null);
        setRating(5);
        setTitle('');
        setComment('');
        setMessage('');

    };


    // DELETE REVIEW
    const handleDeleteReview = async (reviewId) => {

        const confirmed = window.confirm(
            'Are you sure you want to delete your review?'
        );

        if (!confirmed) return;

        try {

            await API.delete(
                `/reviews/${reviewId}`
            );

            setMessage('Your review has been deleted.');

            cancelEdit();

            await fetchReviews();

        } catch (err) {

            setMessage(
                err.response?.data?.message ||
                'Unable to delete review.'
            );

        }

    };


    // LOADING
    if (loading) {

        return <h2 className="product-message">Loading product...</h2>;

    }


    // ERROR
    if (error || !product) {

        return (
            <h2 className="product-message">
                {error || 'Product not found.'}
            </h2>
        );

    }


    const finalPrice =
        product.price - (product.price * product.discount) / 100;

    const myReview = reviews.find(
        review => review.user?._id === currentUserId
    );


    return (

        <>
            <Navbar />

            <div className="product-details-page">

                <Link to="/products" className="back-link">
                    <ArrowLeft size={18} />
                    Back to Products
                </Link>

                <div className="product-details-container">

                    <div className="product-details-image">

                        <img
                            src={product.image || 'https://placehold.co/500x500?text=Beautiva'}
                            alt={product.product_name}
                        />

                    </div>

                    <div className="product-details-info">

                        <p className="details-brand">
                            {product.brand}
                        </p>

                        <h1>{product.product_name}</h1>

                        <p className="details-description">
                            {product.description}
                        </p>

                        <div className="details-price">

                            <h2>₹{finalPrice.toFixed(2)}</h2>

                            {product.discount > 0 && (

                                <>
                                    <del>₹{product.price}</del>
                                    <span>{product.discount}% OFF</span>
                                </>

                            )}

                        </div>

                        <p className="stock-status">

                            {product.stock > 0
                                ? `In Stock (${product.stock} available)`
                                : 'Out of Stock'}

                        </p>

                        <button
                            className="details-cart-button"
                            disabled={product.stock <= 0}
                            onClick={handleAddToCart}
                        >

                            <ShoppingBag size={19} />
                            Add to Bag

                        </button>

                        <div className="product-extra-info">

                            <p>✓ Genuine Beauty Products</p>
                            <p>✓ Secure Shopping Experience</p>
                            <p>✓ Discover Your Beauty with Beautiva</p>

                        </div>

                    </div>

                </div>


                {/* CUSTOMER REVIEWS */}
                <section className="product-reviews-section">

                    <div className="reviews-heading">

                        <h2>Customer Reviews</h2>

                        <div className="average-rating">

                            <Star
                                size={22}
                                fill="#f5a623"
                                color="#f5a623"
                            />

                            <strong>{averageRating.toFixed(1)} / 5</strong>

                            <span>({totalReviews} reviews)</span>

                        </div>

                    </div>


                    {/* REVIEW FORM */}
                    <div className="review-form-section">

                        <h3>
                            {editingReview
                                ? 'Edit Your Review'
                                : 'Write a Review'}
                        </h3>

                        {!isAuthenticated ? (

                            <p className="review-login-message">

                                Please <Link to="/login">login</Link> to share your experience.

                            </p>

                        ) : myReview && !editingReview ? (

                            <p className="review-login-message">

                                You have already reviewed this product.
                                You can edit or delete your existing review below.

                            </p>

                        ) : (

                            <form onSubmit={handleReviewSubmit}>

                                <label>Your Rating</label>

                                <div className="review-star-selector">

                                    {[1, 2, 3, 4, 5].map((star) => (

                                        <button
                                            type="button"
                                            key={star}
                                            className={star <= rating ? 'selected' : ''}
                                            onClick={() => setRating(star)}
                                        >

                                            <Star
                                                size={30}
                                                fill={star <= rating ? '#f5a623' : 'none'}
                                            />

                                        </button>

                                    ))}

                                </div>

                                <label>Review Title</label>

                                <input
                                    type="text"
                                    placeholder="Give your review a title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    maxLength={100}
                                    required
                                />

                                <label>Your Review</label>

                                <textarea
                                    placeholder="Tell us about your experience with this product..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    rows="4"
                                    maxLength={1000}
                                    required
                                />

                                <div className="review-form-buttons">

                                    <button
                                        type="submit"
                                        disabled={reviewLoading}
                                        className="submit-review-button"
                                    >

                                        {reviewLoading
                                            ? 'Please wait...'
                                            : editingReview
                                                ? 'Update Review'
                                                : 'Submit Review'}

                                    </button>

                                    {editingReview && (

                                        <button
                                            type="button"
                                            onClick={cancelEdit}
                                            className="cancel-review-button"
                                        >
                                            Cancel
                                        </button>

                                    )}

                                </div>

                            </form>

                        )}

                        {message && (

                            <p className="review-message">
                                {message}
                            </p>

                        )}

                    </div>


                    {/* DISPLAY REVIEWS */}
                    <div className="reviews-list">

                        <h3>What Our Customers Say</h3>

                        {reviews.length === 0 ? (

                            <p className="no-reviews">

                                No reviews yet. Be the first to review this product!

                            </p>

                        ) : (

                            reviews.map((review) => {

                                const isMyReview =
                                    review.user?._id === currentUserId;

                                return (

                                    <div
                                        className="review-card"
                                        key={review._id}
                                    >

                                        <div className="review-card-top">

                                            <div>

                                                <h4>
                                                    {review.user?.first_name} {review.user?.last_name}
                                                </h4>

                                                <div className="review-stars">

                                                    {[1, 2, 3, 4, 5].map(star => (

                                                        <Star
                                                            key={star}
                                                            size={16}
                                                            fill={star <= review.rating ? '#f5a623' : 'none'}
                                                            color="#f5a623"
                                                        />

                                                    ))}

                                                </div>

                                            </div>

                                            <span>
                                                {new Date(review.createdAt).toLocaleDateString()}
                                            </span>

                                        </div>

                                        <h4 className="review-title">
                                            {review.title}
                                        </h4>

                                        <p className="review-comment">
                                            {review.comment}
                                        </p>

                                        {isMyReview && (

                                            <div className="review-actions">

                                                <button
                                                    onClick={() => handleEditReview(review)}
                                                >

                                                    <Pencil size={15} />
                                                    Edit

                                                </button>

                                                <button
                                                    onClick={() => handleDeleteReview(review._id)}
                                                >

                                                    <Trash2 size={15} />
                                                    Delete

                                                </button>

                                            </div>

                                        )}

                                    </div>

                                );

                            })

                        )}

                    </div>

                </section>

            </div>

            <Footer />

        </>

    );

}

export default ProductDetails;