import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import AdminLogo from '../components/adminlogo';

import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Search,
    RefreshCw,
    UserRound,
    Mail,
    Phone,
    CalendarDays,
    X
} from 'lucide-react';

import { useAuth } from '../context/authcontext';
import './admincustomers.css';

const API_URL = 'http://localhost:5000/api';

function AdminCustomers() {

    const { user, token } = useAuth();

    const [customers, setCustomers] = useState([]);
    const [filteredCustomers, setFilteredCustomers] = useState([]);

    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await axios.get(
                `${API_URL}/users/admin/all`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setCustomers(response.data.customers || []);

        } catch (err) {
            console.error('Fetch Customers Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to fetch customers.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && user?.role === 'admin') {
            fetchCustomers();
        } else {
            setLoading(false);
        }
    }, [token, user]);

    // CUSTOMER SEARCH
    useEffect(() => {
        const value = search.toLowerCase().trim();

        const result = customers.filter(customer => {
            const name =
                `${customer.first_name} ${customer.last_name}`.toLowerCase();

            return (
                name.includes(value) ||
                customer.email?.toLowerCase().includes(value) ||
                customer.mobile?.includes(value)
            );
        });

        setFilteredCustomers(result);

    }, [search, customers]);

    const formatDate = date => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    if (user?.role !== 'admin') {
        return (
            <div className="customer-access-denied">
                <h2>Access Denied</h2>
                <p>Only administrators can access this page.</p>
                <Link to="/">Return Home</Link>
            </div>
        );
    }

    return (
        <div className="admin-customers-layout">

            {/* SIDEBAR */}

            <aside className="admin-sidebar">

                <Link to="/" className="admin-logo">
                    <AdminLogo />
                    <p>ADMIN PANEL</p>
                </Link>

                <nav>
                    <Link to="/admin/dashboard">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/admin/products">
                        <Package size={19} />
                        Products
                    </Link>

                    <Link to="/admin/orders">
                        <ShoppingCart size={19} />
                        Orders
                    </Link>

                    <Link to="/admin/customers" className="active">
                        <Users size={19} />
                        Customers
                    </Link>
                </nav>

                <Link to="/" className="admin-back-home">
                    Back to Store
                </Link>

            </aside>

            {/* MAIN CONTENT */}

            <main className="admin-customers-main">

                <div className="admin-customers-header">

                    <div>
                        <h1>Customer Management</h1>
                        <p>View and manage your registered customers.</p>
                    </div>

                    <button
                        className="customer-refresh-btn"
                        onClick={fetchCustomers}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </div>

                {/* CUSTOMER STATISTICS */}

                <div className="customer-stat-card">

                    <div className="customer-stat-icon">
                        <Users size={25} />
                    </div>

                    <div>
                        <span>Total Customers</span>
                        <h2>{customers.length}</h2>
                    </div>

                </div>

                {/* SEARCH */}

                <div className="customer-search-box">

                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search by name, email or mobile number..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                </div>

                {/* CUSTOMER TABLE */}

                <div className="customer-table-container">

                    {loading ? (

                        <div className="customer-message">
                            Loading customers...
                        </div>

                    ) : error ? (

                        <div className="customer-error">
                            {error}
                        </div>

                    ) : filteredCustomers.length === 0 ? (

                        <div className="customer-message">
                            No customers found.
                        </div>

                    ) : (

                        <table className="customer-table">

                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Email</th>
                                    <th>Mobile</th>
                                    <th>Joined Date</th>
                                    <th>Account</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredCustomers.map(customer => (

                                    <tr key={customer._id}>

                                        <td>
                                            <div className="customer-name-cell">
                                                <div className="customer-avatar">
                                                    {customer.first_name?.charAt(0).toUpperCase()}
                                                </div>

                                                <strong>
                                                    {customer.first_name} {customer.last_name}
                                                </strong>
                                            </div>
                                        </td>

                                        <td>{customer.email}</td>

                                        <td>{customer.mobile}</td>

                                        <td>{formatDate(customer.createdAt)}</td>

                                        <td>
                                            <span className="customer-active-badge">
                                                Active
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="customer-view-btn"
                                                onClick={() => setSelectedCustomer(customer)}
                                            >
                                                View Details
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    )}

                </div>

                <p className="customer-results-count">
                    Showing {filteredCustomers.length} of {customers.length} customers
                </p>

            </main>

            {/* CUSTOMER DETAILS MODAL */}

            {selectedCustomer && (

                <div className="customer-modal-overlay">

                    <div className="customer-modal">

                        <div className="customer-modal-header">

                            <div>
                                <h2>Customer Details</h2>
                                <p>Registered customer information</p>
                            </div>

                            <button onClick={() => setSelectedCustomer(null)}>
                                <X size={22} />
                            </button>

                        </div>

                        <div className="customer-modal-profile">

                            <div className="customer-large-avatar">
                                {selectedCustomer.first_name?.charAt(0).toUpperCase()}
                            </div>

                            <h3>
                                {selectedCustomer.first_name} {selectedCustomer.last_name}
                            </h3>

                            <span>Customer Account</span>

                        </div>

                        <div className="customer-detail-list">

                            <div>
                                <Mail size={19} />
                                <span>
                                    <small>Email Address</small>
                                    <strong>{selectedCustomer.email}</strong>
                                </span>
                            </div>

                            <div>
                                <Phone size={19} />
                                <span>
                                    <small>Mobile Number</small>
                                    <strong>{selectedCustomer.mobile}</strong>
                                </span>
                            </div>

                            <div>
                                <UserRound size={19} />
                                <span>
                                    <small>Account Role</small>
                                    <strong>{selectedCustomer.role}</strong>
                                </span>
                            </div>

                            <div>
                                <CalendarDays size={19} />
                                <span>
                                    <small>Registration Date</small>
                                    <strong>{formatDate(selectedCustomer.createdAt)}</strong>
                                </span>
                            </div>

                        </div>

                        <button
                            className="customer-close-btn"
                            onClick={() => setSelectedCustomer(null)}
                        >
                            Close
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminCustomers;