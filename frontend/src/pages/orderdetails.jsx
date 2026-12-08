import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

import Navbar from '../components/navbar';
import Footer from '../components/footer';

import { useAuth } from '../context/authcontext';

import './orderdetails.css';

function OrderDetails() {

    const { orderId } = useParams();

    const { isAuthenticated, token, loading: authLoading } = useAuth();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancelling, setCancelling] = useState(false);

    // FETCH ORDER DETAILS
    useEffect(() => {

        const fetchOrder = async () => {

            if (authLoading) {
                return;
            }

            if (!isAuthenticated || !token) {

                setError('Please login to view your order.');
                setLoading(false);

                return;

            }

            try {

                const response = await axios.get(
                    `http://localhost:5000/api/orders/user/${orderId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setOrder(response.data.order || response.data);

                setError('');

            } catch (err) {

                console.error('Order details error:', err);

                setError(
                    err.response?.data?.message ||
                    'Unable to load order details.'
                );

            } finally {

                setLoading(false);

            }

        };

        fetchOrder();

    }, [orderId, isAuthenticated, token, authLoading]);


    // FORMAT DATE
    const formatDate = (date) => {

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

    };


    // ORDER TRACKING STEPS
    const trackingSteps = [
        'Pending',
        'Confirmed',
        'Shipped',
        'Delivered'
    ];


    const getCurrentStep = () => {

        if (!order || order.orderStatus === 'Cancelled') {
            return -1;
        }

        return trackingSteps.indexOf(order.orderStatus);

    };


    // CANCEL ORDER
    const handleCancelOrder = async () => {

        const confirmCancel = window.confirm(
            'Are you sure you want to cancel this order?'
        );

        if (!confirmCancel) {
            return;
        }

        try {

            setCancelling(true);

            const response = await axios.patch(

                `http://localhost:5000/api/orders/user/${orderId}/cancel`,

                {},

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }

            );

            setOrder(response.data.order);

            alert('Your order has been cancelled successfully!');

        } catch (err) {

            console.error('Cancel Order Error:', err);

            alert(
                err.response?.data?.message ||
                'Unable to cancel your order.'
            );

        } finally {

            setCancelling(false);

        }

    };


    // CHECK RETURN ELIGIBILITY
    const isReturnEligible = () => {

        if (
            order.orderStatus !== 'Delivered' ||
            !order.deliveredAt
        ) {
            return false;
        }

        const deliveredDate = new Date(order.deliveredAt);

        const currentDate = new Date();

        const daysPassed = Math.floor(
            (currentDate - deliveredDate) / (1000 * 60 * 60 * 24)
        );

        return daysPassed >= 0 && daysPassed <= 7;

    };


    // GET PRODUCT ID
    const getProductId = (item) => {

        if (item.product && typeof item.product === 'object') {
            return item.product._id;
        }

        return item.product || item.productId;

    };


    // CHECK EXISTING RETURN REQUEST
    const hasReturnRequest = (productId) => {

        if (!productId || !Array.isArray(order.returnRequests)) {
            return false;
        }

        return order.returnRequests.some((request) => {

            const requestedProductId =
                request.product?._id ||
                request.product ||
                request.productId;

            return String(requestedProductId) === String(productId);

        });

    };


    // OPEN RETURN PAGE
    const handleReturnProduct = (productId) => {

        if (!productId) {

            alert('Unable to identify this product. Please contact support.');

            return;

        }

        window.location.href =
            `/returns?orderId=${order._id}&productId=${productId}`;

    };


    // LOADING SCREEN
    if (loading || authLoading) {

        return (

            <>
                <Navbar />

                <div className="order-details-message">
                    Loading order details...
                </div>

                <Footer />
            </>

        );

    }


    // ERROR SCREEN
    if (error || !order) {

        return (

            <>
                <Navbar />

                <div className="order-details-message">

                    <h2>{error || 'Order not found'}</h2>

                    <Link to="/my-orders">
                        Back to My Orders
                    </Link>

                </div>

                <Footer />
            </>

        );

    }


    const currentStep = getCurrentStep();

    const address = order.shippingAddress || {};

    const returnEligible = isReturnEligible();


    return (

        <>
            <Navbar />

            <div className="order-details-page">

                {/* ORDER HEADING */}

                <div className="details-heading">

                    <Link to="/my-orders" className="back-orders">
                        ← Back to My Orders
                    </Link>

                    <h1>Order Details</h1>

                    <p>
                        Order ID: {order._id}
                    </p>

                    <p>
                        Placed on {formatDate(order.createdAt)}
                    </p>

                </div>


                {/* ORDER TRACKING */}

                <div className="tracking-card">

                    <h2>Order Tracking</h2>

                    {order.orderStatus === 'Cancelled' ? (

                        <div className="cancelled-message">
                            This order has been cancelled.
                        </div>

                    ) : (

                        <div className="tracking-progress">

                            {trackingSteps.map((step, index) => (

                                <div
                                    className={`tracking-step ${
                                        index <= currentStep ? 'completed' : ''
                                    }`}
                                    key={step}
                                >

                                    <div className="tracking-circle">

                                        {index < currentStep
                                            ? '✓'
                                            : index + 1}

                                    </div>

                                    <p>{step}</p>

                                </div>

                            ))}

                        </div>

                    )}


                    <p className="current-order-status">

                        Current Status: <strong>{order.orderStatus}</strong>

                    </p>


                    {/* CANCEL ORDER BUTTON */}

                    {['Pending', 'Confirmed'].includes(order.orderStatus) &&
                        order.paymentStatus !== 'Paid' && (

                            <div className="cancel-order-section">

                                <button
                                    className="cancel-order-btn"
                                    onClick={handleCancelOrder}
                                    disabled={cancelling}
                                >

                                    {cancelling
                                        ? 'Cancelling...'
                                        : 'Cancel Order'}

                                </button>

                            </div>

                        )}

                </div>


                {/* ORDERED PRODUCTS */}

                <div className="details-card">

                    <h2>Ordered Products</h2>

                    {order.items?.map((item, index) => {

                        const productId = getProductId(item);

                        const alreadyRequested =
                            hasReturnRequest(productId);

                        return (

                            <div
                                className="details-product"
                                key={item._id || index}
                            >

                                <div className="details-product-info">

                                    <h3>{item.product_name}</h3>

                                    <p>
                                        Quantity: {item.quantity}
                                    </p>

                                    {alreadyRequested ? (

                                        <span className="return-requested-label">
                                            Return Already Requested
                                        </span>

                                    ) : returnEligible ? (

                                        <button
                                            className="return-product-btn"
                                            onClick={() =>
                                                handleReturnProduct(productId)
                                            }
                                        >
                                            Request Return
                                        </button>

                                    ) : order.orderStatus === 'Delivered' ? (

                                        <span className="return-expired-label">
                                            Return period expired
                                        </span>

                                    ) : order.orderStatus !== 'Cancelled' ? (

                                        <span className="return-unavailable-label">
                                            Return available after delivery
                                        </span>

                                    ) : null}

                                </div>

                                <strong>
                                    ₹{(
                                        item.price * item.quantity
                                    ).toFixed(2)}
                                </strong>

                            </div>

                        );

                    })}

                </div>


                {/* PRICE SUMMARY */}

                <div className="details-card">

                    <h2>Price Summary</h2>

                    <div className="details-price-row">

                        <span>Subtotal</span>

                        <span>
                            ₹{Number(
                                order.subtotalAmount ?? order.totalAmount
                            ).toFixed(2)}
                        </span>

                    </div>


                    {order.couponCode && (

                        <div className="details-price-row">

                            <span>
                                Coupon ({order.couponCode})
                            </span>

                            <span>Applied</span>

                        </div>

                    )}


                    {order.discountAmount > 0 && (

                        <div className="details-price-row discount">

                            <span>Discount</span>

                            <span>
                                - ₹{Number(
                                    order.discountAmount
                                ).toFixed(2)}
                            </span>

                        </div>

                    )}


                    <div className="details-price-row final-price">

                        <span>Total Amount</span>

                        <span>
                            ₹{Number(order.totalAmount).toFixed(2)}
                        </span>

                    </div>

                </div>


                {/* DELIVERY ADDRESS */}

                <div className="details-card">

                    <h2>Delivery Address</h2>

                    <div className="delivery-details">

                        <h3>{address.fullName}</h3>

                        <p>{address.address}</p>

                        <p>
                            {address.city}, {address.state} - {address.pincode}
                        </p>

                        <p>
                            Phone: {address.phone}
                        </p>

                    </div>

                </div>


                {/* PAYMENT DETAILS */}

                <div className="details-card payment-card">

                    <h2>Payment Information</h2>

                    <div className="details-price-row">

                        <span>Payment Method</span>

                        <strong>{order.paymentMethod}</strong>

                    </div>

                    <div className="details-price-row">

                        <span>Payment Status</span>

                        <strong>{order.paymentStatus}</strong>

                    </div>

                    <div className="details-price-row">

                        <span>Order Status</span>

                        <strong>{order.orderStatus}</strong>

                    </div>

                </div>

            </div>

            <Footer />

        </>

    );

}

export default OrderDetails;