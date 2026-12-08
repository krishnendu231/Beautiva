import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useLocation } from 'react-router-dom';
import AdminLogo from '../components/adminlogo';

import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    IndianRupee,
    Clock,
    CheckCircle,
    AlertTriangle,
    LogOut,
    RefreshCw,
    Tag,
    TicketPercent,
    Star,
    RotateCcw,
    Image,
    Tags,
    FolderOpen,
    Boxes
} from 'lucide-react';

import { useAuth } from '../context/authcontext';

import './admindashboard.css';

function AdminDashboard() {

    const { user, token, logout } = useAuth();
    const location = useLocation();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const API_URL = 'http://localhost:5000/api/dashboard/overview';

    // FETCH DASHBOARD DATA
    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await axios.get(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setDashboard(response.data);

        } catch (err) {
            console.error('Dashboard Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load dashboard data.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchDashboard();
        } else {
            setLoading(false);
        }
    }, [token]);

    // FORMAT CURRENCY
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const statistics = dashboard?.statistics;

    // DASHBOARD CARDS
    const statCards = [
        {
            title: 'Total Products',
            value: statistics?.totalProducts || 0,
            icon: <Package />,
            className: 'pink'
        },
        {
            title: 'Total Customers',
            value: statistics?.totalCustomers || 0,
            icon: <Users />,
            className: 'purple'
        },
        {
            title: 'Total Orders',
            value: statistics?.totalOrders || 0,
            icon: <ShoppingCart />,
            className: 'orange'
        },
        {
            title: 'Total Revenue',
            value: formatCurrency(statistics?.totalRevenue),
            icon: <IndianRupee />,
            className: 'green'
        },
        {
            title: 'Pending Orders',
            value: statistics?.pendingOrders || 0,
            icon: <Clock />,
            className: 'yellow'
        },
        {
            title: 'Delivered Orders',
            value: statistics?.deliveredOrders || 0,
            icon: <CheckCircle />,
            className: 'blue'
        }
    ];

    // SIDEBAR NAVIGATION
    const navigationLinks = [
        {
            title: 'Dashboard',
            path: '/admin/dashboard',
            icon: <LayoutDashboard size={19} />
        },
        {
            title: 'Products',
            path: '/admin/products',
            icon: <Package size={19} />
        },
        {
            title: 'Inventory',
            path: '/admin/inventory',
            icon: <Boxes size={19} />
        },
        {
            title: 'Brands',
            path: '/admin/brands',
            icon: <Tags size={19} />
        },
        {
            title: 'Categories',
            path: '/admin/categories',
            icon: <FolderOpen size={19} />
        },
        {
            title: 'Orders',
            path: '/admin/orders',
            icon: <ShoppingCart size={19} />
        },
        {
            title: 'Customers',
            path: '/admin/customers',
            icon: <Users size={19} />
        },
        {
            title: 'Coupons',
            path: '/admin/coupons',
            icon: <Tag size={19} />
        },
        {
            title: 'Reviews',
            path: '/admin/reviews',
            icon: <Star size={19} />
        },
        {
            title: 'Returns & Refunds',
            path: '/admin/returns',
            icon: <RotateCcw size={19} />
        },
        {
            title: 'Banner Management',
            path: '/admin/banners',
            icon: <Image size={19} />
        }
    ];

    if (loading) {
        return (
            <div className="admin-loading">
                <RefreshCw className="loading-icon" />
                <p>Loading Admin Dashboard...</p>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">

                <Link to="/" className="admin-logo">
                    <AdminLogo />
                    <p>ADMIN PANEL</p>
                </Link>

                {/* ADMIN PROFILE */}
                <div className="admin-profile">

                    <div className="admin-avatar">
                        {user?.first_name?.charAt(0) || 'A'}
                    </div>

                    <div>
                        <h4>{user?.first_name || 'Admin'}</h4>
                        <span>Administrator</span>
                    </div>

                </div>

                {/* NAVIGATION */}
                <nav className="admin-navigation">

                    {navigationLinks.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={
                                location.pathname === item.path
                                    ? 'active'
                                    : ''
                            }
                        >
                            {item.icon}
                            {item.title}
                        </Link>
                    ))}

                </nav>

                {/* LOGOUT */}
                <button
                    className="admin-logout"
                    onClick={logout}
                >
                    <LogOut size={19} />
                    Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-main">

                {/* HEADER */}
                <header className="admin-header">

                    <div>
                        <h1>Dashboard Overview</h1>
                        <p>
                            Welcome back! Here's what's happening at Beautiva.
                        </p>
                    </div>

                    <button
                        className="refresh-dashboard"
                        onClick={fetchDashboard}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </header>

                {/* ERROR */}
                {error && (
                    <div className="dashboard-error">
                        <AlertTriangle size={20} />
                        {error}
                    </div>
                )}

                {!error && statistics && (
                    <>

                        {/* STATISTICS */}
                        <section className="dashboard-stats">

                            {statCards.map((card, index) => (
                                <div
                                    className="dashboard-stat-card"
                                    key={index}
                                >

                                    <div className={`stat-icon ${card.className}`}>
                                        {card.icon}
                                    </div>

                                    <div>
                                        <p>{card.title}</p>
                                        <h2>{card.value}</h2>
                                    </div>

                                </div>
                            ))}

                        </section>

                        {/* QUICK ADMIN ACTIONS */}
                        <section className="admin-section">

                            <div className="section-heading">
                                <div>
                                    <h2>Quick Management</h2>
                                    <p>Manage your Beautiva store</p>
                                </div>
                            </div>

                            <div className="admin-quick-actions">

                                {/* PRODUCTS */}
                                <Link
                                    to="/admin/products"
                                    className="quick-action-card"
                                >
                                    <Package size={25} />
                                    <div>
                                        <h3>Manage Products</h3>
                                        <p>Add, edit and delete products</p>
                                    </div>
                                </Link>

                                {/* INVENTORY */}
                                <Link
                                    to="/admin/inventory"
                                    className="quick-action-card"
                                >
                                    <Boxes size={25} />
                                    <div>
                                        <h3>Manage Inventory</h3>
                                        <p>Monitor stock, update quantities and view stock history</p>
                                    </div>
                                </Link>

                                {/* BRANDS */}
                                <Link
                                    to="/admin/brands"
                                    className="quick-action-card"
                                >
                                    <Tags size={25} />
                                    <div>
                                        <h3>Manage Brands</h3>
                                        <p>Add, edit and manage brand logos</p>
                                    </div>
                                </Link>

                                {/* CATEGORIES */}
                                <Link
                                    to="/admin/categories"
                                    className="quick-action-card"
                                >
                                    <FolderOpen size={25} />
                                    <div>
                                        <h3>Manage Categories</h3>
                                        <p>Add, edit and manage categories</p>
                                    </div>
                                </Link>

                                {/* ORDERS */}
                                <Link
                                    to="/admin/orders"
                                    className="quick-action-card"
                                >
                                    <ShoppingCart size={25} />
                                    <div>
                                        <h3>Manage Orders</h3>
                                        <p>Track customer orders</p>
                                    </div>
                                </Link>

                                {/* CUSTOMERS */}
                                <Link
                                    to="/admin/customers"
                                    className="quick-action-card"
                                >
                                    <Users size={25} />
                                    <div>
                                        <h3>Manage Customers</h3>
                                        <p>View registered customers</p>
                                    </div>
                                </Link>

                                {/* COUPONS */}
                                <Link
                                    to="/admin/coupons"
                                    className="quick-action-card"
                                >
                                    <TicketPercent size={25} />
                                    <div>
                                        <h3>Manage Coupons</h3>
                                        <p>Create and manage discount offers</p>
                                    </div>
                                </Link>

                                {/* REVIEWS */}
                                <Link
                                    to="/admin/reviews"
                                    className="quick-action-card"
                                >
                                    <Star size={25} />
                                    <div>
                                        <h3>Manage Reviews</h3>
                                        <p>View and manage customer reviews</p>
                                    </div>
                                </Link>

                                {/* RETURNS */}
                                <Link
                                    to="/admin/returns"
                                    className="quick-action-card"
                                >
                                    <RotateCcw size={25} />
                                    <div>
                                        <h3>Returns & Refunds</h3>
                                        <p>Review returns and manage refunds</p>
                                    </div>
                                </Link>

                                {/* BANNERS */}
                                <Link
                                    to="/admin/banners"
                                    className="quick-action-card"
                                >
                                    <Image size={25} />
                                    <div>
                                        <h3>Manage Banners</h3>
                                        <p>Add, edit and manage homepage banners</p>
                                    </div>
                                </Link>

                            </div>

                        </section>

                        {/* RECENT ORDERS */}
                        <section className="admin-section">

                            <div className="section-heading">

                                <div>
                                    <h2>Recent Orders</h2>
                                    <p>Latest customer purchases</p>
                                </div>

                                <Link to="/admin/orders">
                                    View All
                                </Link>

                            </div>

                            <div className="admin-table-container">

                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Customer</th>
                                            <th>Amount</th>
                                            <th>Payment</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {dashboard.recentOrders?.length > 0 ? (

                                            dashboard.recentOrders.map((order) => (
                                                <tr key={order._id}>

                                                    <td>
                                                        #{order._id.slice(-6).toUpperCase()}
                                                    </td>

                                                    <td>
                                                        {order.user
                                                            ? `${order.user.first_name} ${order.user.last_name}`
                                                            : 'Customer'}
                                                    </td>

                                                    <td>
                                                        {formatCurrency(order.totalAmount)}
                                                    </td>

                                                    <td>
                                                        {order.paymentStatus}
                                                    </td>

                                                    <td>
                                                        <span className={`order-status ${order.orderStatus?.toLowerCase()}`}>
                                                            {order.orderStatus}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        {formatDate(order.createdAt)}
                                                    </td>

                                                </tr>
                                            ))

                                        ) : (

                                            <tr>
                                                <td colSpan="6" className="empty-table">
                                                    No orders available.
                                                </td>
                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </section>

                        {/* LOW STOCK PRODUCTS */}
                        <section className="admin-section">

                            <div className="section-heading">

                                <div>
                                    <h2>Low Stock Alerts</h2>
                                    <p>Products that need restocking</p>
                                </div>

                                <span className="low-stock-count">
                                    {statistics.lowStockCount || 0} Products
                                </span>

                            </div>

                            <div className="low-stock-container">

                                {dashboard.lowStockProducts?.length > 0 ? (

                                    dashboard.lowStockProducts.map((product) => (
                                        <div
                                            className="low-stock-item"
                                            key={product._id}
                                        >

                                            <div className="low-stock-info">

                                                <div className="low-stock-image">

                                                    {product.image ? (
                                                        <img
                                                            src={product.image}
                                                            alt={product.product_name}
                                                        />
                                                    ) : (
                                                        <Package size={23} />
                                                    )}

                                                </div>

                                                <div>
                                                    <h4>{product.product_name}</h4>
                                                    <p>
                                                        {formatCurrency(product.price)}
                                                    </p>
                                                </div>

                                            </div>

                                            <div className="stock-warning">
                                                <AlertTriangle size={16} />
                                                {product.stock} left
                                            </div>

                                        </div>
                                    ))

                                ) : (

                                    <p className="no-low-stock">
                                        All products have sufficient stock!
                                    </p>

                                )}

                            </div>

                        </section>

                    </>
                )}

            </main>

        </div>
    );
}

export default AdminDashboard;