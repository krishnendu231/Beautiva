import { useEffect, useState } from 'react';
import axios from 'axios';
import {
    RotateCcw,
    Package,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle
} from 'lucide-react';

import Navbar from '../components/navbar';
import Footer from '../components/footer';

import './returns.css';

const API_URL = 'http://localhost:5000';

const returnReasons = [
    'Damaged Product',
    'Wrong Product Received',
    'Product Not as Described',
    'Quality Issue',
    'Other'
];

function Returns() {
    const [orders, setOrders] = useState([]);
    const [returnRequests, setReturnRequests] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [selectedItem, setSelectedItem] = useState(null);

    const [formData, setFormData] = useState({
        quantity: 1,
        reason: '',
        description: ''
    });

    const [submitting, setSubmitting] = useState(false);

    // AUTH CONFIGURATION
    const getAuthConfig = () => {
        const token = localStorage.getItem('token');

        if (!token) {
            throw new Error('Please login to continue.');
        }

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    };

    // FETCH ORDERS AND RETURN REQUESTS
    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');

            const config = getAuthConfig();

            const [ordersResponse, returnsResponse] = await Promise.all([
                axios.get(`${API_URL}/api/orders/user`, config),
                axios.get(`${API_URL}/api/orders/user/returns`, config)
            ]);

            setOrders(ordersResponse.data.orders || []);
            setReturnRequests(
                returnsResponse.data.returnRequests || []
            );

        } catch (err) {
            console.error('Fetch Returns Error:', err);
            console.error('Backend Response:', err.response?.data);

            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to load your orders and return requests.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // OPEN RETURN FORM
    const openReturnForm = (order, item) => {
        const productId = item.product?._id || item.product;

        if (!productId) {
            setError('Product ID is missing. Please contact support.');
            return;
        }

        setSelectedItem({
            orderId: order._id,
            productId,
            productName: item.product_name,
            purchasedQuantity: item.quantity
        });

        setFormData({
            quantity: 1,
            reason: '',
            description: ''
        });

        setError('');
        setSuccess('');
    };

    // CLOSE RETURN FORM
    const closeReturnForm = () => {
        setSelectedItem(null);
        setError('');
    };

    // HANDLE FORM INPUT
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // SUBMIT RETURN REQUEST
    const handleReturnSubmit = async (e) => {
        e.preventDefault();

        if (!selectedItem) {
            setError('Please select a product to return.');
            return;
        }

        if (!formData.reason) {
            setError('Please select a return reason.');
            return;
        }

        const quantity = Number(formData.quantity);

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > selectedItem.purchasedQuantity
        ) {
            setError('Please enter a valid return quantity.');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            setSuccess('');

            const config = getAuthConfig();

            const requestData = {
                productId: selectedItem.productId,
                quantity,
                reason: formData.reason,
                description: formData.description.trim()
            };

            console.log('Return Request URL:',
                `${API_URL}/api/orders/user/${selectedItem.orderId}/return`
            );

            console.log('Return Request Data:', requestData);

            const response = await axios.post(
                `${API_URL}/api/orders/user/${selectedItem.orderId}/return`,
                requestData,
                config
            );

            console.log('Return Request Success:', response.data);

            setSuccess(
                response.data.message ||
                'Your return request has been submitted successfully!'
            );

            setSelectedItem(null);

            await fetchData();

        } catch (err) {
            console.error('Return Request Error:', err);

            console.error(
                'Backend Error Response:',
                err.response?.data
            );

            console.error(
                'HTTP Status:',
                err.response?.status
            );

            const backendMessage =
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message;

            setError(
                backendMessage ||
                'Unable to submit your return request.'
            );

        } finally {
            setSubmitting(false);
        }
    };

    // CANCEL RETURN REQUEST
    const handleCancelReturn = async (returnRequest) => {
        const confirmCancel = window.confirm(
            'Are you sure you want to cancel this return request?'
        );

        if (!confirmCancel) return;

        try {
            setError('');
            setSuccess('');

            const config = getAuthConfig();

            const response = await axios.delete(
                `${API_URL}/api/orders/user/${returnRequest.orderId}/return/${returnRequest._id}`,
                config
            );

            setSuccess(
                response.data.message ||
                'Return request cancelled successfully.'
            );

            await fetchData();

        } catch (err) {
            console.error('Cancel Return Error:', err);
            console.error('Backend Response:', err.response?.data);

            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to cancel the return request.'
            );
        }
    };

    // CHECK WHETHER PRODUCT ALREADY HAS A RETURN REQUEST
    const hasReturnRequest = (orderId, productId) => {
        return returnRequests.some(request => {
            const requestProductId =
                request.product?._id || request.product;

            return (
                String(request.orderId) === String(orderId) &&
                String(requestProductId) === String(productId)
            );
        });
    };

    // STATUS ICON
    const getStatusIcon = (status) => {
        switch (status) {
            case 'Approved':
            case 'Product Returned':
            case 'Processed':
                return <CheckCircle size={16} />;

            case 'Rejected':
                return <XCircle size={16} />;

            default:
                return <Clock size={16} />;
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="returns-loading">
                    Loading your return information...
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />

            <div className="returns-page">

                <div className="returns-header">
                    <div>
                        <span className="returns-subtitle">
                            BEAUTIVA CUSTOMER SERVICE
                        </span>

                        <h1>Returns & Refunds</h1>

                        <p>
                            Manage your product returns and track refund updates.
                        </p>
                    </div>

                    <div className="returns-header-icon">
                        <RotateCcw size={42} />
                    </div>
                </div>

                {error && (
                    <div className="returns-alert error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="returns-alert success">
                        <CheckCircle size={18} />
                        {success}
                    </div>
                )}

                {/* RETURN REQUEST FORM */}

                {selectedItem && (
                    <div className="return-form-overlay">
                        <div className="return-form-card">

                            <div className="return-form-heading">
                                <h2>Request a Return</h2>

                                <button
                                    type="button"
                                    onClick={closeReturnForm}
                                >
                                    ×
                                </button>
                            </div>

                            <p className="return-product-name">
                                {selectedItem.productName}
                            </p>

                            <form onSubmit={handleReturnSubmit}>

                                <label>Quantity</label>

                                <input
                                    type="number"
                                    name="quantity"
                                    min="1"
                                    max={selectedItem.purchasedQuantity}
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    required
                                />

                                <label>Reason for Return</label>

                                <select
                                    name="reason"
                                    value={formData.reason}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select a reason
                                    </option>

                                    {returnReasons.map(reason => (
                                        <option key={reason} value={reason}>
                                            {reason}
                                        </option>
                                    ))}
                                </select>

                                <label>Description</label>

                                <textarea
                                    name="description"
                                    placeholder="Explain the issue with your product..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    maxLength="500"
                                    rows="4"
                                />

                                <div className="return-form-buttons">

                                    <button
                                        type="button"
                                        className="return-cancel-button"
                                        onClick={closeReturnForm}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="return-submit-button"
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? 'Submitting...'
                                            : 'Submit Request'}
                                    </button>

                                </div>

                            </form>
                        </div>
                    </div>
                )}

                {/* RETURN REQUESTS */}

                <section className="return-section">

                    <div className="return-section-heading">
                        <h2>My Return Requests</h2>
                        <span>{returnRequests.length} Requests</span>
                    </div>

                    {returnRequests.length === 0 ? (
                        <div className="returns-empty">
                            <RotateCcw size={38} />

                            <h3>No Return Requests Yet</h3>

                            <p>
                                Your submitted return requests will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="return-request-list">

                            {returnRequests.map(request => (
                                <div
                                    className="return-request-card"
                                    key={request._id}
                                >

                                    <div className="return-request-info">

                                        <h3>{request.product_name}</h3>

                                        <p>
                                            Order ID: {request.orderId}
                                        </p>

                                        <p>
                                            Quantity: {request.quantity}
                                        </p>

                                        <p>
                                            Reason: {request.reason}
                                        </p>

                                        <p>
                                            Requested: {
                                                request.requestedAt
                                                    ? new Date(request.requestedAt).toLocaleDateString()
                                                    : 'N/A'
                                            }
                                        </p>

                                    </div>

                                    <div className="return-status-details">

                                        <span className={`return-status ${request.returnStatus?.toLowerCase().replaceAll(' ', '-')}`}>
                                            {getStatusIcon(request.returnStatus)}
                                            {request.returnStatus}
                                        </span>

                                        <span className="refund-status">
                                            Refund: {request.refundStatus}
                                        </span>

                                        {request.returnStatus === 'Requested' && (
                                            <button
                                                className="cancel-return-button"
                                                onClick={() => handleCancelReturn(request)}
                                            >
                                                Cancel Request
                                            </button>
                                        )}

                                    </div>

                                </div>
                            ))}

                        </div>
                    )}

                </section>

                {/* DELIVERED ORDERS */}

                <section className="return-section">

                    <div className="return-section-heading">
                        <h2>Eligible Orders</h2>
                        <span>Delivered Products</span>
                    </div>

                    {orders.filter(order => order.orderStatus === 'Delivered').length === 0 ? (
                        <div className="returns-empty">
                            <Package size={38} />

                            <h3>No Delivered Orders</h3>

                            <p>
                                Products from your delivered orders will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="delivered-orders-list">

                            {orders
                                .filter(order => order.orderStatus === 'Delivered')
                                .map(order => (

                                    <div className="delivered-order-card" key={order._id}>

                                        <div className="delivered-order-header">

                                            <div>
                                                <h3>
                                                    Order #{order._id.slice(-8).toUpperCase()}
                                                </h3>

                                                <p>
                                                    Delivered: {
                                                        order.deliveredAt
                                                            ? new Date(order.deliveredAt).toLocaleDateString()
                                                            : 'Delivery date unavailable'
                                                    }
                                                </p>
                                            </div>

                                            <span className="delivered-badge">
                                                <CheckCircle size={15} />
                                                Delivered
                                            </span>

                                        </div>

                                        <div className="delivered-order-items">

                                            {order.items.map((item, index) => {

                                                const productId =
                                                    item.product?._id || item.product;

                                                const alreadyRequested =
                                                    hasReturnRequest(order._id, productId);

                                                return (
                                                    <div
                                                        className="delivered-item"
                                                        key={productId || index}
                                                    >

                                                        <div className="delivered-item-info">

                                                            <Package size={24} />

                                                            <div>
                                                                <h4>{item.product_name}</h4>

                                                                <p>
                                                                    Quantity: {item.quantity}
                                                                </p>

                                                                <p>
                                                                    ₹{item.price}
                                                                </p>
                                                            </div>

                                                        </div>

                                                        {alreadyRequested ? (
                                                            <button
                                                                className="return-disabled-button"
                                                                disabled
                                                            >
                                                                Return Requested
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="request-return-button"
                                                                onClick={() => openReturnForm(order, item)}
                                                            >
                                                                Request Return
                                                            </button>
                                                        )}

                                                    </div>
                                                );
                                            })}

                                        </div>

                                    </div>

                                ))}

                        </div>
                    )}

                </section>

                <div className="return-policy-note">
                    <AlertCircle size={19} />

                    <p>
                        <strong>Return Policy:</strong> Return requests must be
                        submitted within 7 days of delivery. All requests are
                        subject to review and approval by the Beautiva team.
                    </p>
                </div>

            </div>

            <Footer />
        </>
    );
}

export default Returns;