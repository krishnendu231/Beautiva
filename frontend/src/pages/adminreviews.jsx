import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    TicketPercent,
    Star,
    Search,
    Trash2,
    MessageSquare,
    RefreshCw
} from 'lucide-react';

import { useAuth } from '../context/authcontext';

import './adminreviews.css';
import AdminLogo from '../components/adminlogo';

const API_URL = 'http://localhost:5000/api';

function AdminReviews() {
    const { user } = useAuth();

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [ratingFilter, setRatingFilter] = useState('All');
    const [selectedReview, setSelectedReview] = useState(null);
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');

    const authConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await axios.get(
                `${API_URL}/reviews/admin/all`,
                authConfig
            );

            setReviews(response.data.reviews || []);

        } catch (err) {
            console.error('Fetch Reviews Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load customer reviews.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === 'admin') {
            fetchReviews();
        } else {
            setLoading(false);
        }
    }, [user]);

    const handleDelete = async (reviewId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this review?'
        );

        if (!confirmed) return;

        try {
            await axios.delete(
                `${API_URL}/reviews/admin/${reviewId}`,
                authConfig
            );

            setReviews(prev =>
                prev.filter(review => review._id !== reviewId)
            );

            if (selectedReview?._id === reviewId) {
                setSelectedReview(null);
            }

            alert('Review deleted successfully.');

        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to delete review.'
            );
        }
    };

    const filteredReviews = reviews.filter(review => {
        const customerName =
            `${review.user?.first_name || ''} ${review.user?.last_name || ''}`;

        const productName = review.product?.product_name || '';

        const searchMatch =
            customerName.toLowerCase().includes(search.toLowerCase()) ||
            (review.user?.email || '').toLowerCase().includes(search.toLowerCase()) ||
            productName.toLowerCase().includes(search.toLowerCase()) ||
            review.title.toLowerCase().includes(search.toLowerCase());

        const ratingMatch =
            ratingFilter === 'All' ||
            review.rating === Number(ratingFilter);

        return searchMatch && ratingMatch;
    });

    const averageRating = reviews.length
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        : 0;

    const ratingCounts = [5, 4, 3, 2, 1].map(rating => ({
        rating,
        count: reviews.filter(review => review.rating === rating).length
    }));

    if (user?.role !== 'admin') {
        return (
            <div className="admin-review-denied">
                <h2>Access Denied</h2>
                <p>Only administrators can access this page.</p>
                <Link to="/">Go Home</Link>
            </div>
        );
    }

    return (
        <div className="admin-reviews-layout">

            {/* SIDEBAR */}
            <aside className="admin-reviews-sidebar">

                <div className="admin-reviews-logo">
                    <AdminLogo />
                    <small>ADMIN PANEL</small>
                </div>

                <nav>
                    <Link to="/admin/dashboard">
                        <LayoutDashboard size={18} />
                        Dashboard
                    </Link>

                    <Link to="/admin/products">
                        <Package size={18} />
                        Products
                    </Link>

                    <Link to="/admin/orders">
                        <ShoppingCart size={18} />
                        Orders
                    </Link>

                    <Link to="/admin/customers">
                        <Users size={18} />
                        Customers
                    </Link>

                    <Link to="/admin/coupons">
                        <TicketPercent size={18} />
                        Coupons
                    </Link>

                    <Link to="/admin/reviews" className="active">
                        <Star size={18} />
                        Reviews
                    </Link>
                </nav>

                <Link to="/" className="admin-reviews-back">
                    ← Back to Store
                </Link>

            </aside>


            {/* MAIN CONTENT */}
            <main className="admin-reviews-main">

                <div className="admin-reviews-header">
                    <div>
                        <h1>Reviews Management</h1>
                        <p>Monitor customer feedback and product ratings.</p>
                    </div>

                    <button
                        className="admin-review-refresh"
                        onClick={fetchReviews}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>


                {/* STATISTICS */}
                <div className="admin-review-stats">

                    <div className="admin-review-stat-card">
                        <div className="review-stat-icon">
                            <MessageSquare />
                        </div>
                        <div>
                            <p>Total Reviews</p>
                            <h2>{reviews.length}</h2>
                        </div>
                    </div>

                    <div className="admin-review-stat-card">
                        <div className="review-stat-icon">
                            <Star />
                        </div>
                        <div>
                            <p>Average Rating</p>
                            <h2>{averageRating.toFixed(1)} / 5</h2>
                        </div>
                    </div>

                    <div className="admin-review-stat-card">
                        <div className="review-stat-icon">
                            <Star />
                        </div>
                        <div>
                            <p>5-Star Reviews</p>
                            <h2>{ratingCounts[0].count}</h2>
                        </div>
                    </div>

                </div>


                {/* RATING BREAKDOWN */}
                <div className="admin-rating-breakdown">
                    <h3>Rating Breakdown</h3>

                    {ratingCounts.map(item => (
                        <div className="rating-breakdown-row" key={item.rating}>
                            <span>{item.rating} Stars</span>

                            <div className="rating-progress">
                                <div
                                    style={{
                                        width: `${reviews.length
                                            ? (item.count / reviews.length) * 100
                                            : 0}%`
                                    }}
                                />
                            </div>

                            <span>{item.count}</span>
                        </div>
                    ))}
                </div>


                {/* SEARCH AND FILTER */}
                <div className="admin-review-filters">

                    <div className="admin-review-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search customer, product or review..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={ratingFilter}
                        onChange={e => setRatingFilter(e.target.value)}
                    >
                        <option value="All">All Ratings</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                    </select>

                </div>


                {/* REVIEWS TABLE */}
                <div className="admin-reviews-table-container">

                    <div className="admin-reviews-table-heading">
                        <h3>Customer Reviews</h3>
                        <span>{filteredReviews.length} results</span>
                    </div>

                    {loading ? (
                        <p className="admin-reviews-message">Loading reviews...</p>
                    ) : error ? (
                        <div className="admin-reviews-message">
                            <p>{error}</p>
                            <button onClick={fetchReviews}>Try Again</button>
                        </div>
                    ) : filteredReviews.length === 0 ? (
                        <p className="admin-reviews-message">
                            No customer reviews found.
                        </p>
                    ) : (

                        <div className="admin-reviews-table-scroll">
                            <table className="admin-reviews-table">

                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>Product</th>
                                        <th>Rating</th>
                                        <th>Review</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredReviews.map(review => (

                                        <tr key={review._id}>

                                            <td>
                                                <strong>
                                                    {review.user?.first_name} {review.user?.last_name}
                                                </strong>
                                                <small>
                                                    {review.user?.email}
                                                </small>
                                            </td>

                                            <td>
                                                <div className="admin-review-product">
                                                    {review.product?.image && (
                                                        <img
                                                            src={review.product.image}
                                                            alt={review.product.product_name}
                                                        />
                                                    )}

                                                    <span>
                                                        {review.product?.product_name || 'Product unavailable'}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="admin-review-stars">
                                                    <Star size={15} fill="#f5a623" />
                                                    {review.rating}/5
                                                </div>
                                            </td>

                                            <td>
                                                <div className="admin-review-title">
                                                    {review.title}
                                                </div>
                                                <small>
                                                    {review.comment.length > 55
                                                        ? `${review.comment.substring(0, 55)}...`
                                                        : review.comment}
                                                </small>
                                            </td>

                                            <td>
                                                {new Date(review.createdAt).toLocaleDateString()}
                                            </td>

                                            <td>
                                                <div className="admin-review-actions">

                                                    <button
                                                        className="view-review-button"
                                                        onClick={() => setSelectedReview(review)}
                                                    >
                                                        View
                                                    </button>

                                                    <button
                                                        className="delete-review-button"
                                                        onClick={() => handleDelete(review._id)}
                                                        title="Delete Review"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                    ))}
                                </tbody>

                            </table>
                        </div>
                    )}

                </div>

            </main>


            {/* REVIEW DETAILS MODAL */}
            {selectedReview && (
                <div
                    className="admin-review-modal-overlay"
                    onClick={() => setSelectedReview(null)}
                >
                    <div
                        className="admin-review-modal"
                        onClick={e => e.stopPropagation()}
                    >

                        <button
                            className="admin-review-modal-close"
                            onClick={() => setSelectedReview(null)}
                        >
                            ×
                        </button>

                        <h2>Review Details</h2>

                        <div className="review-modal-detail">
                            <span>Customer</span>
                            <strong>
                                {selectedReview.user?.first_name} {selectedReview.user?.last_name}
                            </strong>
                        </div>

                        <div className="review-modal-detail">
                            <span>Email</span>
                            <strong>{selectedReview.user?.email || 'Unavailable'}</strong>
                        </div>

                        <div className="review-modal-detail">
                            <span>Product</span>
                            <strong>
                                {selectedReview.product?.product_name || 'Product unavailable'}
                            </strong>
                        </div>

                        <div className="review-modal-detail">
                            <span>Rating</span>
                            <strong>{selectedReview.rating} / 5 Stars</strong>
                        </div>

                        <div className="review-modal-detail">
                            <span>Review Title</span>
                            <strong>{selectedReview.title}</strong>
                        </div>

                        <div className="review-modal-comment">
                            <span>Customer Comment</span>
                            <p>{selectedReview.comment}</p>
                        </div>

                        <div className="review-modal-detail">
                            <span>Submitted On</span>
                            <strong>
                                {new Date(selectedReview.createdAt).toLocaleString()}
                            </strong>
                        </div>

                        <button
                            className="modal-delete-review"
                            onClick={() => handleDelete(selectedReview._id)}
                        >
                            <Trash2 size={17} />
                            Delete Review
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminReviews;