import { useEffect, useState } from 'react';
import axios from 'axios';
import {
    RotateCcw,
    Search,
    CheckCircle,
    XCircle,
    Clock,
    Package,
    RefreshCw,
    AlertCircle
} from 'lucide-react';

import AdminLogo from '../components/adminlogo';
import './adminreturns.css';

const API_URL = 'http://localhost:5000';

function AdminReturns() {
    const [returns, setReturns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const getAuthConfig = () => {
        const token = localStorage.getItem('token');

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    };

    // FETCH ALL RETURN REQUESTS
    const fetchReturns = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await axios.get(
                `${API_URL}/api/orders/admin/returns`,
                getAuthConfig()
            );

            setReturns(response.data.returnRequests || []);

        } catch (err) {
            console.error('Fetch Admin Returns Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load return requests.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReturns();
    }, []);

    // UPDATE RETURN OR REFUND STATUS
    const updateReturn = async (request, updateData, confirmationMessage) => {
        const confirmed = window.confirm(confirmationMessage);

        if (!confirmed) return;

        try {
            setUpdatingId(request._id);
            setError('');
            setSuccess('');

            await axios.put(
                `${API_URL}/api/orders/admin/${request.orderId}/returns/${request._id}`,
                updateData,
                getAuthConfig()
            );

            setSuccess('Return request updated successfully.');

            await fetchReturns();

        } catch (err) {
            console.error('Update Return Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to update this return request.'
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // SEARCH AND FILTER
    const filteredReturns = returns.filter(request => {
        const customerName = request.customer
            ? `${request.customer.first_name || ''} ${request.customer.last_name || ''}`
            : '';

        const searchValue = search.toLowerCase();

        const matchesSearch =
            (request.product_name || '').toLowerCase().includes(searchValue) ||
            customerName.toLowerCase().includes(searchValue) ||
            (request.customer?.email || '').toLowerCase().includes(searchValue) ||
            (request.orderId || '').toLowerCase().includes(searchValue);

        const matchesStatus =
            statusFilter === 'All' ||
            request.returnStatus === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Approved':
            case 'Product Returned':
            case 'Processed':
                return <CheckCircle size={15} />;

            case 'Rejected':
                return <XCircle size={15} />;

            default:
                return <Clock size={15} />;
        }
    };

    if (loading) {
        return (
            <div className="admin-returns-loading">
                <RefreshCw size={25} className="returns-spin" />
                <p>Loading return requests...</p>
            </div>
        );
    }

    return (
        <div className="admin-returns-page">

            {/* HEADER */}

            <div className="admin-returns-header">
                <div>
                    <AdminLogo />
                    <span className="admin-returns-subtitle">
                        BEAUTIVA ADMIN PANEL
                    </span>

                    <h1>Return & Refund Management</h1>

                    <p>
                        Review customer return requests and manage refund updates.
                    </p>
                </div>

                <button
                    className="admin-returns-refresh"
                    onClick={fetchReturns}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* ALERTS */}

            {error && (
                <div className="admin-returns-alert error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-returns-alert success">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            {/* STATISTICS */}

            <div className="admin-returns-stats">

                <div className="admin-return-stat">
                    <div className="admin-return-stat-icon">
                        <RotateCcw size={22} />
                    </div>

                    <div>
                        <p>Total Requests</p>
                        <h2>{returns.length}</h2>
                    </div>
                </div>

                <div className="admin-return-stat">
                    <div className="admin-return-stat-icon pending">
                        <Clock size={22} />
                    </div>

                    <div>
                        <p>Pending Requests</p>
                        <h2>
                            {returns.filter(
                                item => item.returnStatus === 'Requested'
                            ).length}
                        </h2>
                    </div>
                </div>

                <div className="admin-return-stat">
                    <div className="admin-return-stat-icon approved">
                        <CheckCircle size={22} />
                    </div>

                    <div>
                        <p>Approved</p>
                        <h2>
                            {returns.filter(
                                item => item.returnStatus === 'Approved'
                            ).length}
                        </h2>
                    </div>
                </div>

                <div className="admin-return-stat">
                    <div className="admin-return-stat-icon refunded">
                        <RefreshCw size={22} />
                    </div>

                    <div>
                        <p>Refund Processed</p>
                        <h2>
                            {returns.filter(
                                item => item.refundStatus === 'Processed'
                            ).length}
                        </h2>
                    </div>
                </div>

            </div>

            {/* SEARCH AND FILTER */}

            <div className="admin-returns-toolbar">

                <div className="admin-returns-search">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search customer, product or order ID..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                >
                    <option value="All">All Statuses</option>
                    <option value="Requested">Requested</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Product Returned">Product Returned</option>
                </select>

            </div>

            {/* RETURN REQUEST TABLE */}

            <div className="admin-returns-table-container">

                <table className="admin-returns-table">

                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Product</th>
                            <th>Order ID</th>
                            <th>Quantity</th>
                            <th>Reason</th>
                            <th>Return Status</th>
                            <th>Refund Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {filteredReturns.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="admin-returns-empty">
                                    <Package size={35} />
                                    <p>No return requests found.</p>
                                </td>
                            </tr>
                        ) : (

                            filteredReturns.map(request => {

                                const customerName = request.customer
                                    ? `${request.customer.first_name || ''} ${request.customer.last_name || ''}`.trim()
                                    : 'Unknown Customer';

                                const isUpdating = updatingId === request._id;

                                return (
                                    <tr key={request._id}>

                                        <td>
                                            <div className="admin-return-customer">
                                                <strong>{customerName}</strong>
                                                <span>{request.customer?.email || 'N/A'}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <strong>{request.product_name}</strong>
                                        </td>

                                        <td>
                                            <span className="admin-return-order-id">
                                                {request.orderId?.slice(-8).toUpperCase()}
                                            </span>
                                        </td>

                                        <td>{request.quantity}</td>

                                        <td>{request.reason}</td>

                                        <td>
                                            <span className={`admin-return-status ${request.returnStatus?.toLowerCase().replaceAll(' ', '-')}`}>
                                                {getStatusIcon(request.returnStatus)}
                                                {request.returnStatus}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`admin-refund-status ${request.refundStatus?.toLowerCase().replaceAll(' ', '-')}`}>
                                                {request.refundStatus}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admin-return-actions">

                                                {request.returnStatus === 'Requested' && (
                                                    <>
                                                        <button
                                                            className="approve-return"
                                                            disabled={isUpdating}
                                                            onClick={() => updateReturn(
                                                                request,
                                                                { returnStatus: 'Approved' },
                                                                'Approve this return request?'
                                                            )}
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="reject-return"
                                                            disabled={isUpdating}
                                                            onClick={() => updateReturn(
                                                                request,
                                                                { returnStatus: 'Rejected' },
                                                                'Reject this return request?'
                                                            )}
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}

                                                {request.returnStatus === 'Approved' && (
                                                    <button
                                                        className="mark-returned"
                                                        disabled={isUpdating}
                                                        onClick={() => updateReturn(
                                                            request,
                                                            { returnStatus: 'Product Returned' },
                                                            'Confirm that the returned product has been received?'
                                                        )}
                                                    >
                                                        Mark Returned
                                                    </button>
                                                )}

                                                {request.returnStatus === 'Product Returned' &&
                                                    request.refundStatus !== 'Processed' && (
                                                        <button
                                                            className="process-refund"
                                                            disabled={isUpdating}
                                                            onClick={() => updateReturn(
                                                                request,
                                                                { refundStatus: 'Processed' },
                                                                'Mark this refund as processed?'
                                                            )}
                                                        >
                                                            Process Refund
                                                        </button>
                                                    )}

                                                {request.returnStatus === 'Rejected' && (
                                                    <span className="no-action">
                                                        Request Rejected
                                                    </span>
                                                )}

                                                {request.refundStatus === 'Processed' && (
                                                    <span className="no-action completed">
                                                        Completed
                                                    </span>
                                                )}

                                                {isUpdating && (
                                                    <span className="updating-text">
                                                        Updating...
                                                    </span>
                                                )}

                                            </div>
                                        </td>

                                    </tr>
                                );
                            })

                        )}

                    </tbody>

                </table>

            </div>

            <div className="admin-returns-note">
                <AlertCircle size={18} />

                <p>
                    <strong>Important:</strong> Mark a refund as processed only
                    after the refund has actually been handled. This project
                    currently tracks refund status; it does not transfer money.
                </p>
            </div>

        </div>
    );
}

export default AdminReturns;