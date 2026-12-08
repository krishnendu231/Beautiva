import { useEffect, useState } from 'react';
import axios from 'axios';

import {
    Tag,
    Plus,
    Trash2,
    Search,
    X,
    TicketPercent,
    CalendarDays
} from 'lucide-react';

import './admincoupons.css';
import AdminLogo from '../components/adminlogo';

const API_URL = 'http://localhost:5000/api/coupons';

const initialForm = {
    code: '',
    description: '',
    discountType: 'Percentage',
    discountValue: '',
    minOrderAmount: '0',
    maxDiscount: '0',
    expiryDate: '',
    usageLimit: '0',
    isActive: true
};

function AdminCoupons() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState(initialForm);

    // GET AUTH CONFIGURATION
    const getAuthConfig = () => ({
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
        }
    });

    // FETCH ALL COUPONS
    const fetchCoupons = async () => {
        try {
            setLoading(true);

            const response = await axios.get(API_URL);

            const couponList =
                response.data.coupons ||
                response.data.data ||
                [];

            setCoupons(Array.isArray(couponList) ? couponList : []);

        } catch (error) {
            console.error('Fetch Coupons Error:', error);

            alert(
                error.response?.data?.message ||
                'Unable to fetch coupons.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // CREATE COUPON
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.code.trim()) {
            alert('Please enter a coupon code.');
            return;
        }

        if (!form.discountValue || Number(form.discountValue) <= 0) {
            alert('Please enter a valid discount value.');
            return;
        }

        if (!form.expiryDate) {
            alert('Please select an expiry date.');
            return;
        }

        if (
            form.discountType === 'Percentage' &&
            Number(form.discountValue) > 100
        ) {
            alert('Percentage discount cannot exceed 100%.');
            return;
        }

        if (Number(form.minOrderAmount) < 0 ||
            Number(form.maxDiscount) < 0 ||
            Number(form.usageLimit) < 0) {
            alert('Amount and usage limit cannot be negative.');
            return;
        }

        try {
            setSaving(true);

            // IMPORTANT: Backend field name is "code"
            const couponData = {
                code: form.code.trim().toUpperCase(),
                description: form.description.trim(),
                discountType: form.discountType,
                discountValue: Number(form.discountValue),
                minOrderAmount: Number(form.minOrderAmount || 0),
                maxDiscount: Number(form.maxDiscount || 0),
                expiryDate: form.expiryDate,
                usageLimit: Number(form.usageLimit || 0),
                isActive: form.isActive
            };

            console.log('Coupon Request Data:', couponData);

            const response = await axios.post(
                `${API_URL}/add`,
                couponData,
                getAuthConfig()
            );

            console.log('Coupon Created:', response.data);

            alert('Coupon created successfully!');

            setForm({ ...initialForm });
            setShowForm(false);

            await fetchCoupons();

        } catch (error) {
            console.error(
                'Create Coupon Error:',
                error.response?.data || error
            );

            alert(
                error.response?.data?.message ||
                'Failed to create coupon. Please check the required fields.'
            );

        } finally {
            setSaving(false);
        }
    };

    // DELETE COUPON
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this coupon?'
        );

        if (!confirmDelete) return;

        try {
            await axios.delete(
                `${API_URL}/${id}`,
                getAuthConfig()
            );

            setCoupons((previous) =>
                previous.filter((coupon) => coupon._id !== id)
            );

            alert('Coupon deleted successfully.');

        } catch (error) {
            console.error(
                'Delete Coupon Error:',
                error.response?.data || error
            );

            alert(
                error.response?.data?.message ||
                'Failed to delete coupon.'
            );
        }
    };

    // SEARCH COUPONS
    const filteredCoupons = coupons.filter((coupon) =>
        (coupon.code || '')
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleDateString('en-IN');
    };

    // COUPON STATISTICS
    const activeCoupons = coupons.filter(
        (coupon) => coupon.isActive
    ).length;

    const nonExpiredCoupons = coupons.filter(
        (coupon) =>
            coupon.expiryDate &&
            new Date(coupon.expiryDate) >= new Date()
    ).length;

    if (loading) {
        return (
            <div className="coupon-loading">
                Loading coupons...
            </div>
        );
    }

    return (
        <div className="admin-coupons-page">

            {/* SIDEBAR */}
            <aside className="coupon-sidebar">

                <AdminLogo />
                <p>ADMIN PANEL</p>

                <a href="/admin/dashboard">Dashboard</a>
                <a href="/admin/products">Products</a>
                <a href="/admin/orders">Orders</a>
                <a href="/admin/customers">Customers</a>

                <a
                    href="/admin/coupons"
                    className="active"
                >
                    Coupons
                </a>

            </aside>

            {/* MAIN CONTENT */}
            <main className="coupon-main">

                {/* HEADER */}
                <div className="coupon-header">

                    <div>
                        <h1>Coupon Management</h1>
                        <p>
                            Create and manage your store discount coupons.
                        </p>
                    </div>

                    <button
                        className="add-coupon-btn"
                        onClick={() => setShowForm(true)}
                    >
                        <Plus size={18} />
                        Add Coupon
                    </button>

                </div>

                {/* STATISTICS */}
                <div className="coupon-stats">

                    <div className="coupon-stat-card">
                        <Tag size={25} />

                        <div>
                            <h3>{coupons.length}</h3>
                            <p>Total Coupons</p>
                        </div>
                    </div>

                    <div className="coupon-stat-card">
                        <TicketPercent size={25} />

                        <div>
                            <h3>{activeCoupons}</h3>
                            <p>Active Coupons</p>
                        </div>
                    </div>

                    <div className="coupon-stat-card">
                        <CalendarDays size={25} />

                        <div>
                            <h3>{nonExpiredCoupons}</h3>
                            <p>Not Expired</p>
                        </div>
                    </div>

                </div>

                {/* COUPON TABLE */}
                <div className="coupon-content">

                    <div className="coupon-search">

                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search coupon code..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                    </div>

                    <div className="coupon-table-wrapper">

                        <table className="coupon-table">

                            <thead>
                                <tr>
                                    <th>Coupon Code</th>
                                    <th>Discount</th>
                                    <th>Minimum Order</th>
                                    <th>Expiry Date</th>
                                    <th>Usage</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredCoupons.length > 0 ? (

                                    filteredCoupons.map((coupon) => (

                                        <tr key={coupon._id}>

                                            <td>
                                                <strong>
                                                    {coupon.code}
                                                </strong>

                                                <small>
                                                    {coupon.description || 'No description'}
                                                </small>
                                            </td>

                                            <td>
                                                {coupon.discountType === 'Percentage'
                                                    ? `${coupon.discountValue}%`
                                                    : `₹${coupon.discountValue}`}
                                            </td>

                                            <td>
                                                ₹{coupon.minOrderAmount || 0}
                                            </td>

                                            <td>
                                                {formatDate(coupon.expiryDate)}
                                            </td>

                                            <td>
                                                {coupon.usedCount || 0}
                                                {' / '}
                                                {coupon.usageLimit || 'Unlimited'}
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        coupon.isActive
                                                            ? 'coupon-status active'
                                                            : 'coupon-status inactive'
                                                    }
                                                >
                                                    {coupon.isActive
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </span>

                                            </td>

                                            <td>

                                                <button
                                                    className="coupon-delete-btn"
                                                    onClick={() =>
                                                        handleDelete(coupon._id)
                                                    }
                                                    title="Delete coupon"
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="coupon-empty"
                                        >
                                            No coupons found.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </main>

            {/* CREATE COUPON MODAL */}
            {showForm && (

                <div className="coupon-modal-overlay">

                    <div className="coupon-modal">

                        <div className="coupon-modal-header">

                            <div>
                                <h2>Create New Coupon</h2>
                                <p>
                                    Add a discount offer to your store.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setForm({ ...initialForm });
                                }}
                            >
                                <X />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            {/* COUPON CODE */}
                            <label>Coupon Code</label>

                            <input
                                type="text"
                                name="code"
                                placeholder="e.g. BEAUTY20"
                                value={form.code}
                                onChange={handleChange}
                                required
                            />

                            {/* DESCRIPTION */}
                            <label>Description</label>

                            <input
                                type="text"
                                name="description"
                                placeholder="Enter coupon description"
                                value={form.description}
                                onChange={handleChange}
                            />

                            {/* DISCOUNT TYPE AND VALUE */}
                            <div className="coupon-form-row">

                                <div>
                                    <label>Discount Type</label>

                                    <select
                                        name="discountType"
                                        value={form.discountType}
                                        onChange={handleChange}
                                    >
                                        <option value="Percentage">
                                            Percentage
                                        </option>

                                        <option value="Fixed">
                                            Fixed Amount
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label>Discount Value</label>

                                    <input
                                        type="number"
                                        name="discountValue"
                                        min="1"
                                        value={form.discountValue}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                            </div>

                            {/* MINIMUM ORDER AND MAX DISCOUNT */}
                            <div className="coupon-form-row">

                                <div>
                                    <label>Minimum Order (₹)</label>

                                    <input
                                        type="number"
                                        name="minOrderAmount"
                                        min="0"
                                        value={form.minOrderAmount}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label>Maximum Discount (₹)</label>

                                    <input
                                        type="number"
                                        name="maxDiscount"
                                        min="0"
                                        value={form.maxDiscount}
                                        onChange={handleChange}
                                    />
                                </div>

                            </div>

                            {/* EXPIRY AND USAGE */}
                            <div className="coupon-form-row">

                                <div>
                                    <label>Expiry Date</label>

                                    <input
                                        type="date"
                                        name="expiryDate"
                                        min={new Date().toISOString().split('T')[0]}
                                        value={form.expiryDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label>Usage Limit</label>

                                    <input
                                        type="number"
                                        name="usageLimit"
                                        min="0"
                                        value={form.usageLimit}
                                        onChange={handleChange}
                                        placeholder="0 = unlimited"
                                    />
                                </div>

                            </div>

                            {/* ACTIVE STATUS */}
                            <label className="coupon-checkbox">

                                <input
                                    type="checkbox"
                                    name="isActive"
                                    checked={form.isActive}
                                    onChange={handleChange}
                                />

                                Activate this coupon

                            </label>

                            {/* SUBMIT */}
                            <button
                                type="submit"
                                className="coupon-submit-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Creating...'
                                    : 'Create Coupon'}
                            </button>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminCoupons;