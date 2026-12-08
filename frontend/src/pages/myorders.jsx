import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import Navbar from '../components/navbar';
import Footer from '../components/footer';

import { useAuth } from '../context/authcontext';

import './MyOrders.css';

function MyOrders() {

    const { isAuthenticated, token, loading: authLoading } = useAuth();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');


    // FETCH USER ORDERS
    useEffect(() => {

        const fetchOrders = async () => {

            if (authLoading) {
                return;
            }

            if (!isAuthenticated || !token) {
                setError('Please login to view your orders.');
                setLoading(false);
                return;
            }

            try {

                const response = await axios.get(
                    'http://localhost:5000/api/orders/user',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const orderData = response.data.orders || [];

                setOrders(Array.isArray(orderData) ? orderData : []);

                setError('');

            } catch (err) {

                console.error('Error fetching orders:', err);

                setError(
                    err.response?.data?.message ||
                    'Unable to load your orders.'
                );

            } finally {

                setLoading(false);

            }

        };

        fetchOrders();

    }, [isAuthenticated, token, authLoading]);


    // FORMAT DATE
    const formatDate = (date) => {

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

    };


    // STATUS CLASS
    const getStatusClass = (status) => {

        return status?.toLowerCase() || 'pending';

    };


    return (

        <>
            <Navbar />

            <div className="my-orders-page">

                {/* HEADING */}

                <div className="orders-heading">

                    <h1>My Orders</h1>

                    <p>
                        Track and manage your Beautiva purchases.
                    </p>

                </div>


                {/* LOADING */}

                {loading || authLoading ? (

                    <p className="orders-message">
                        Loading your orders...
                    </p>

                ) : error ? (

                    <p className="orders-message error-message">
                        {error}
                    </p>

                ) : orders.length === 0 ? (

                    /* EMPTY ORDERS */

                    <div className="empty-orders">

                        <h2>No Orders Yet!</h2>

                        <p>
                            Your beauty journey starts with your first order.
                        </p>

                        <Link to="/products">
                            Start Shopping
                        </Link>

                    </div>

                ) : (

                    /* ORDERS LIST */

                    <div className="orders-list">

                        {orders.map((order) => (

                            <div className="order-card" key={order._id}>

                                {/* ORDER HEADER */}

                                <div className="order-top">

                                    <div>

                                        <h3>
                                            Order #{order._id.slice(-8).toUpperCase()}
                                        </h3>

                                        <p>
                                            Placed on {formatDate(order.createdAt)}
                                        </p>

                                    </div>

                                    <span
                                        className={`order-status ${getStatusClass(order.orderStatus)}`}
                                    >
                                        {order.orderStatus}
                                    </span>

                                </div>


                                {/* ORDERED PRODUCTS */}

                                <div className="order-products">

                                    {order.items?.map((item, index) => (

                                        <div
                                            className="order-product"
                                            key={item._id || index}
                                        >

                                            <div className="order-product-info">

                                                <h4>{item.product_name}</h4>

                                                <p>
                                                    Quantity: {item.quantity}
                                                </p>

                                                <p>
                                                    Price: ₹{Number(item.price).toFixed(2)}
                                                </p>

                                            </div>

                                            <span>
                                                ₹{(
                                                    item.price * item.quantity
                                                ).toFixed(2)}
                                            </span>

                                        </div>

                                    ))}

                                </div>


                                {/* PRICE SUMMARY */}

                                <div className="order-summary">

                                    <p>
                                        Subtotal:

                                        <span>
                                            ₹{Number(
                                                order.subtotalAmount ?? order.totalAmount
                                            ).toFixed(2)}
                                        </span>
                                    </p>

                                    {order.couponCode && (

                                        <p>
                                            Coupon:

                                            <span>
                                                {order.couponCode}
                                            </span>
                                        </p>

                                    )}

                                    {order.discountAmount > 0 && (

                                        <p className="order-discount">

                                            Coupon Discount:

                                            <span>
                                                - ₹{Number(
                                                    order.discountAmount
                                                ).toFixed(2)}
                                            </span>

                                        </p>

                                    )}

                                    <p className="order-total">

                                        Total Amount:

                                        <span>
                                            ₹{Number(order.totalAmount).toFixed(2)}
                                        </span>

                                    </p>

                                </div>


                                {/* PAYMENT INFORMATION */}

                                <div className="order-bottom">

                                    <p>
                                        Payment Method:

                                        <strong>
                                            {order.paymentMethod}
                                        </strong>
                                    </p>

                                    <p>
                                        Payment Status:

                                        <strong
                                            className={`payment-status ${getStatusClass(order.paymentStatus)}`}
                                        >
                                            {order.paymentStatus}
                                        </strong>
                                    </p>

                                </div>


                                {/* VIEW ORDER DETAILS */}

                                <div className="view-order-details">

                                    <Link to={`/order-details/${order._id}`}>
                                        View Order Details →
                                    </Link>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

            <Footer />

        </>

    );

}

export default MyOrders;