import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Search,
    Eye,
    X,
    RefreshCw
} from 'lucide-react';

import { useAuth } from '../context/authcontext';
import './adminorders.css';
import AdminLogo from '../components/adminlogo';

const API_URL = 'http://localhost:5000/api';

function AdminOrders() {

    const { user, token } = useAuth();

    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingOrder, setUpdatingOrder] = useState('');

    const statuses = [
        'Pending',
        'Confirmed',
        'Shipped',
        'Delivered',
        'Cancelled'
    ];

    // FETCH ALL ORDERS
    const fetchOrders = async () => {

        try {

            setLoading(true);
            setError('');

            const response = await axios.get(
                `${API_URL}/orders/admin/all`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setOrders(response.data.orders || []);

        } catch (err) {

            console.error('Fetch Orders Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to fetch orders.'
            );

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        if (token && user?.role === 'admin') {
            fetchOrders();
        } else {
            setLoading(false);
        }

    }, [token, user]);

    // SEARCH AND FILTER
    useEffect(() => {

        let result = [...orders];

        if (search.trim()) {

            const searchValue = search.toLowerCase();

            result = result.filter(order => {

                const customerName =
                    `${order.user?.first_name || ''} ${order.user?.last_name || ''}`
                        .toLowerCase();

                const email = order.user?.email?.toLowerCase() || '';

                return (
                    order._id.toLowerCase().includes(searchValue) ||
                    customerName.includes(searchValue) ||
                    email.includes(searchValue)
                );

            });

        }

        if (statusFilter !== 'All') {

            result = result.filter(
                order => order.orderStatus === statusFilter
            );

        }

        setFilteredOrders(result);

    }, [search, statusFilter, orders]);

    // UPDATE ORDER STATUS
    const handleStatusChange = async (orderId, newStatus) => {

        try {

            setUpdatingOrder(orderId);

            const response = await axios.put(
                `${API_URL}/orders/${orderId}/status`,
                {
                    orderStatus: newStatus
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedOrder = response.data.order;

            setOrders(previousOrders =>
                previousOrders.map(order =>
                    order._id === orderId
                        ? updatedOrder
                        : order
                )
            );

            if (selectedOrder?._id === orderId) {
                setSelectedOrder(updatedOrder);
            }

            alert('Order status updated successfully!');

        } catch (err) {

            console.error('Update Status Error:', err);

            alert(
                err.response?.data?.message ||
                'Failed to update order status.'
            );

        } finally {

            setUpdatingOrder('');

        }

    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR'
        });
    };

    if (user?.role !== 'admin') {

        return (
            <div className="admin-access-denied">
                <h2>Access Denied</h2>
                <p>Only administrators can access this page.</p>
                <Link to="/">Return Home</Link>
            </div>
        );

    }

    return (

        <div className="admin-orders-layout">

            {/* SIDEBAR */}

            <aside className="admin-sidebar">

                <div className="admin-sidebar-logo">
                    <AdminLogo />
                    <span>ADMIN PANEL</span>
                </div>

                <nav>

                    <Link to="/admin/dashboard">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/admin/products">
                        <Package size={19} />
                        Products
                    </Link>

                    <Link to="/admin/orders" className="active">
                        <ShoppingCart size={19} />
                        Orders
                    </Link>

                    <Link to="/admin/customers">
                        <Users size={19} />
                        Customers
                    </Link>

                </nav>

                <Link to="/" className="admin-back-home">
                    Back to Store
                </Link>

            </aside>

            {/* MAIN CONTENT */}

            <main className="admin-orders-main">

                <div className="admin-orders-header">

                    <div>
                        <h1>Order Management</h1>
                        <p>Manage and track all customer orders.</p>
                    </div>

                    <button
                        className="admin-refresh-btn"
                        onClick={fetchOrders}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </div>

                {/* STATISTICS */}

                <div className="admin-order-stats">

                    <div>
                        <span>Total Orders</span>
                        <h2>{orders.length}</h2>
                    </div>

                    <div>
                        <span>Pending</span>
                        <h2>
                            {orders.filter(
                                order => order.orderStatus === 'Pending'
                            ).length}
                        </h2>
                    </div>

                    <div>
                        <span>Shipped</span>
                        <h2>
                            {orders.filter(
                                order => order.orderStatus === 'Shipped'
                            ).length}
                        </h2>
                    </div>

                    <div>
                        <span>Delivered</span>
                        <h2>
                            {orders.filter(
                                order => order.orderStatus === 'Delivered'
                            ).length}
                        </h2>
                    </div>

                </div>

                {/* SEARCH AND FILTER */}

                <div className="admin-order-toolbar">

                    <div className="admin-order-search">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search by order ID, customer or email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Orders</option>

                        {statuses.map(status => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}

                    </select>

                </div>

                {/* ORDER TABLE */}

                <div className="admin-orders-table-container">

                    {loading ? (

                        <div className="admin-orders-message">
                            Loading orders...
                        </div>

                    ) : error ? (

                        <div className="admin-orders-error">
                            {error}
                        </div>

                    ) : filteredOrders.length === 0 ? (

                        <div className="admin-orders-message">
                            No orders found.
                        </div>

                    ) : (

                        <table className="admin-orders-table">

                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredOrders.map(order => (

                                    <tr key={order._id}>

                                        <td>
                                            #{order._id.slice(-8).toUpperCase()}
                                        </td>

                                        <td>
                                            <strong>
                                                {order.user?.first_name} {order.user?.last_name}
                                            </strong>
                                            <small>
                                                {order.user?.email}
                                            </small>
                                        </td>

                                        <td>
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td className="admin-order-amount">
                                            {formatAmount(order.totalAmount)}
                                        </td>

                                        <td>
                                            <span className="admin-payment-method">
                                                {order.paymentMethod}
                                            </span>
                                            <small>
                                                {order.paymentStatus}
                                            </small>
                                        </td>

                                        <td>

                                            <select
                                                className={`admin-status-select status-${order.orderStatus.toLowerCase()}`}
                                                value={order.orderStatus}
                                                disabled={updatingOrder === order._id}
                                                onChange={e =>
                                                    handleStatusChange(
                                                        order._id,
                                                        e.target.value
                                                    )
                                                }
                                            >

                                                {statuses.map(status => (
                                                    <option
                                                        key={status}
                                                        value={status}
                                                    >
                                                        {status}
                                                    </option>
                                                ))}

                                            </select>

                                        </td>

                                        <td>
                                            <button
                                                className="admin-view-order-btn"
                                                onClick={() => setSelectedOrder(order)}
                                            >
                                                <Eye size={17} />
                                                View
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    )}

                </div>

            </main>

            {/* ORDER DETAILS MODAL */}

            {selectedOrder && (

                <div className="admin-order-modal-overlay">

                    <div className="admin-order-modal">

                        <div className="admin-order-modal-header">

                            <div>
                                <h2>Order Details</h2>
                                <p>
                                    Order #{selectedOrder._id.slice(-8).toUpperCase()}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedOrder(null)}
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <div className="admin-order-modal-body">

                            <h3>Customer Information</h3>

                            <p>
                                <strong>Name:</strong>{' '}
                                {selectedOrder.shippingAddress?.fullName}
                            </p>

                            <p>
                                <strong>Email:</strong>{' '}
                                {selectedOrder.user?.email}
                            </p>

                            <p>
                                <strong>Phone:</strong>{' '}
                                {selectedOrder.shippingAddress?.phone}
                            </p>

                            <h3>Delivery Address</h3>

                            <p>
                                {selectedOrder.shippingAddress?.address},
                                {' '}{selectedOrder.shippingAddress?.city},
                                {' '}{selectedOrder.shippingAddress?.state}
                                {' - '}{selectedOrder.shippingAddress?.pincode}
                            </p>

                            <h3>Ordered Products</h3>

                            {selectedOrder.items?.map((item, index) => (

                                <div
                                    className="admin-order-item"
                                    key={index}
                                >

                                    <div>
                                        <strong>{item.product_name}</strong>
                                        <small>Quantity: {item.quantity}</small>
                                    </div>

                                    <strong>
                                        {formatAmount(item.price * item.quantity)}
                                    </strong>

                                </div>

                            ))}

                            <div className="admin-order-total">

                                <p>
                                    Subtotal:
                                    <strong>
                                        {formatAmount(selectedOrder.subtotalAmount)}
                                    </strong>
                                </p>

                                <p>
                                    Discount:
                                    <strong>
                                        - {formatAmount(selectedOrder.discountAmount)}
                                    </strong>
                                </p>

                                <p>
                                    Total Amount:
                                    <strong>
                                        {formatAmount(selectedOrder.totalAmount)}
                                    </strong>
                                </p>

                            </div>

                            <h3>Payment Information</h3>

                            <p>
                                <strong>Method:</strong> {selectedOrder.paymentMethod}
                            </p>

                            <p>
                                <strong>Payment Status:</strong> {selectedOrder.paymentStatus}
                            </p>

                            <p>
                                <strong>Order Status:</strong> {selectedOrder.orderStatus}
                            </p>

                            <p>
                                <strong>Order Date:</strong> {formatDate(selectedOrder.createdAt)}
                            </p>

                            <div className="admin-modal-status">

                                <label>Update Order Status</label>

                                <select
                                    value={selectedOrder.orderStatus}
                                    disabled={updatingOrder === selectedOrder._id}
                                    onChange={e =>
                                        handleStatusChange(
                                            selectedOrder._id,
                                            e.target.value
                                        )
                                    }
                                >

                                    {statuses.map(status => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}

                                </select>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default AdminOrders;