import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useLocation } from 'react-router-dom';

import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Tag,
    Tags,
    FolderOpen,
    Star,
    RotateCcw,
    Image,
    Boxes,
    LogOut,
    RefreshCw,
    Search,
    Plus,
    Minus,
    AlertTriangle,
    CheckCircle,
    XCircle,
    History,
    X,
    ClipboardList
} from 'lucide-react';

import { useAuth } from '../context/authcontext';
import AdminLogo from '../components/adminlogo';

import './admininventory.css';

const API_URL = 'http://localhost:5000/api/inventory';

function AdminInventory() {

    const { user, token, logout } = useAuth();
    const location = useLocation();

    const [overview, setOverview] = useState({
        totalProducts: 0,
        totalStock: 0,
        lowStock: 0,
        outOfStock: 0
    });

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [adjustModal, setAdjustModal] = useState(false);
    const [historyModal, setHistoryModal] = useState(false);

    const [adjustment, setAdjustment] = useState({
        action: 'ADD',
        quantity: '',
        note: ''
    });

    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const headers = {
        Authorization: `Bearer ${token}`
    };

    // SIDEBAR LINKS
    const navigationLinks = [
        { title: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={19} /> },
        { title: 'Products', path: '/admin/products', icon: <Package size={19} /> },
        { title: 'Inventory', path: '/admin/inventory', icon: <Boxes size={19} /> },
        { title: 'Brands', path: '/admin/brands', icon: <Tags size={19} /> },
        { title: 'Categories', path: '/admin/categories', icon: <FolderOpen size={19} /> },
        { title: 'Orders', path: '/admin/orders', icon: <ShoppingCart size={19} /> },
        { title: 'Customers', path: '/admin/customers', icon: <Users size={19} /> },
        { title: 'Coupons', path: '/admin/coupons', icon: <Tag size={19} /> },
        { title: 'Reviews', path: '/admin/reviews', icon: <Star size={19} /> },
        { title: 'Returns & Refunds', path: '/admin/returns', icon: <RotateCcw size={19} /> },
        { title: 'Banner Management', path: '/admin/banners', icon: <Image size={19} /> }
    ];

    // FETCH INVENTORY OVERVIEW
    const fetchOverview = async () => {
        try {
            const response = await axios.get(`${API_URL}/overview`, { headers });

            setOverview(
                response.data.overview || {
                    totalProducts: 0,
                    totalStock: 0,
                    lowStock: 0,
                    outOfStock: 0
                }
            );

        } catch (err) {
            console.error('Inventory Overview Error:', err);
            throw err;
        }
    };

    // FETCH INVENTORY PRODUCTS
    const fetchProducts = async () => {
        try {
            const params = {};

            if (search.trim()) params.search = search.trim();
            if (status) params.status = status;

            const response = await axios.get(API_URL, {
                headers,
                params
            });

            setProducts(
                response.data.products ||
                response.data.data ||
                []
            );

        } catch (err) {
            console.error('Inventory Products Error:', err);
            throw err;
        }
    };

    // FETCH ALL INVENTORY DATA
    const fetchInventory = async () => {
        try {
            setLoading(true);
            setError('');

            await Promise.all([
                fetchOverview(),
                fetchProducts()
            ]);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load inventory data.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchInventory();
        } else {
            setLoading(false);
            setError('Please log in as an administrator.');
        }
    }, [token]);

    // SEARCH AND FILTER
    useEffect(() => {
        if (!token) return;

        const timer = setTimeout(() => {
            fetchProducts().catch((err) => {
                setError(
                    err.response?.data?.message ||
                    'Unable to search inventory.'
                );
            });
        }, 400);

        return () => clearTimeout(timer);

    }, [search, status, token]);

    // STOCK STATUS
    const getStockStatus = (stock) => {
        if (stock === 0) {
            return {
                label: 'Out of Stock',
                className: 'out'
            };
        }

        if (stock <= 10) {
            return {
                label: 'Low Stock',
                className: 'low'
            };
        }

        return {
            label: 'In Stock',
            className: 'available'
        };
    };

    // OPEN ADJUSTMENT MODAL
    const openAdjustModal = (product) => {
        setSelectedProduct(product);

        setAdjustment({
            action: 'ADD',
            quantity: '',
            note: ''
        });

        setMessage('');
        setAdjustModal(true);
    };

    // CLOSE ADJUSTMENT MODAL
    const closeAdjustModal = () => {
        setAdjustModal(false);
        setSelectedProduct(null);
        setMessage('');
    };

    // UPDATE STOCK
    const handleStockAdjustment = async (e) => {
        e.preventDefault();

        if (!selectedProduct) return;

        const quantity = Number(adjustment.quantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            setMessage('Please enter a valid positive whole number.');
            return;
        }

        if (
            adjustment.action === 'REMOVE' &&
            quantity > selectedProduct.stock
        ) {
            setMessage('You cannot remove more stock than is available.');
            return;
        }

        try {
            setSaving(true);
            setMessage('');

            await axios.patch(
                `${API_URL}/${selectedProduct._id}/adjust`,
                {
                    action: adjustment.action,
                    quantity,
                    note: adjustment.note
                },
                { headers }
            );

            closeAdjustModal();
            await fetchInventory();

            setMessage('Stock updated successfully!');

        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'Unable to update stock.'
            );

        } finally {
            setSaving(false);
        }
    };

    // FETCH PRODUCT STOCK HISTORY
    const openHistoryModal = async (product) => {
        setSelectedProduct(product);
        setHistory([]);
        setHistoryModal(true);
        setHistoryLoading(true);

        try {
            const response = await axios.get(
                `${API_URL}/${product._id}/history`,
                { headers }
            );

            setHistory(
                response.data.history ||
                response.data.transactions ||
                response.data.data ||
                []
            );

        } catch (err) {
            console.error('Stock History Error:', err);
            setMessage(
                err.response?.data?.message ||
                'Unable to load stock history.'
            );

        } finally {
            setHistoryLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const statCards = [
        {
            title: 'Total Products',
            value: overview.totalProducts,
            icon: <Package size={24} />,
            className: 'inventory-pink'
        },
        {
            title: 'Total Stock Units',
            value: overview.totalStock,
            icon: <Boxes size={24} />,
            className: 'inventory-purple'
        },
        {
            title: 'Low Stock',
            value: overview.lowStock,
            icon: <AlertTriangle size={24} />,
            className: 'inventory-orange'
        },
        {
            title: 'Out of Stock',
            value: overview.outOfStock,
            icon: <XCircle size={24} />,
            className: 'inventory-red'
        }
    ];

    return (
        <div className="inventory-dashboard">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">

                <Link to="/" className="admin-logo">
                    <AdminLogo />
                    <p>ADMIN PANEL</p>
                </Link>

                <div className="admin-profile">
                    <div className="admin-avatar">
                        {user?.first_name?.charAt(0) || 'A'}
                    </div>

                    <div>
                        <h4>{user?.first_name || 'Admin'}</h4>
                        <span>Administrator</span>
                    </div>
                </div>

                <nav className="admin-navigation">
                    {navigationLinks.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={
                                location.pathname === item.path ? 'active' : ''
                            }
                        >
                            {item.icon}
                            {item.title}
                        </Link>
                    ))}
                </nav>

                <button className="admin-logout" onClick={logout}>
                    <LogOut size={19} />
                    Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}
            <main className="inventory-main">

                {/* HEADER */}
                <header className="inventory-header">

                    <div>
                        <span className="inventory-eyebrow">
                            BEAUTIVA ADMINISTRATION
                        </span>

                        <h1>Inventory Management</h1>

                        <p>
                            Monitor product stock and manage your inventory.
                        </p>
                    </div>

                    <button
                        className="inventory-refresh"
                        onClick={fetchInventory}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </header>

                {/* SUCCESS / ERROR MESSAGE */}
                {error && (
                    <div className="inventory-alert error-alert">
                        <AlertTriangle size={19} />
                        {error}
                    </div>
                )}

                {message && !adjustModal && (
                    <div className="inventory-alert success-alert">
                        <CheckCircle size={19} />
                        {message}
                        <button onClick={() => setMessage('')}>
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* OVERVIEW CARDS */}
                <section className="inventory-stats">

                    {statCards.map((card) => (
                        <div className="inventory-stat-card" key={card.title}>

                            <div className={`inventory-stat-icon ${card.className}`}>
                                {card.icon}
                            </div>

                            <div>
                                <p>{card.title}</p>
                                <h2>{card.value ?? 0}</h2>
                            </div>

                        </div>
                    ))}

                </section>

                {/* INVENTORY TABLE */}
                <section className="inventory-section">

                    <div className="inventory-section-heading">
                        <div>
                            <h2>Product Stock</h2>
                            <p>View and update the stock of your products.</p>
                        </div>

                        <span className="inventory-product-count">
                            {products.length} Products
                        </span>
                    </div>

                    {/* SEARCH AND FILTER */}
                    <div className="inventory-toolbar">

                        <div className="inventory-search">
                            <Search size={19} />

                            <input
                                type="text"
                                placeholder="Search product or brand..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            className="inventory-filter"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="">All Products</option>
                            <option value="available">In Stock</option>
                            <option value="low">Low Stock</option>
                            <option value="out">Out of Stock</option>
                        </select>

                    </div>

                    {loading ? (

                        <div className="inventory-loading">
                            <RefreshCw className="loading-icon" />
                            <p>Loading inventory...</p>
                        </div>

                    ) : (

                        <div className="inventory-table-wrapper">

                            <table className="inventory-table">

                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Brand</th>
                                        <th>Category</th>
                                        <th>Available Stock</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {products.length > 0 ? (

                                        products.map((product) => {
                                            const stockStatus = getStockStatus(
                                                Number(product.stock || 0)
                                            );

                                            return (
                                                <tr key={product._id}>

                                                    <td>
                                                        <div className="inventory-product">

                                                            <div className="inventory-product-image">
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
                                                                <span>
                                                                    #{product._id.slice(-6).toUpperCase()}
                                                                </span>
                                                            </div>

                                                        </div>
                                                    </td>

                                                    <td>{product.brand || 'N/A'}</td>

                                                    <td>
                                                        {product.category?.category_name || 'N/A'}
                                                    </td>

                                                    <td>
                                                        <strong className="inventory-stock-number">
                                                            {product.stock}
                                                        </strong>
                                                        <span className="stock-unit"> units</span>
                                                    </td>

                                                    <td>
                                                        <span className={`inventory-status ${stockStatus.className}`}>
                                                            {stockStatus.label}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="inventory-actions">

                                                            <button
                                                                className="stock-adjust-button"
                                                                onClick={() => openAdjustModal(product)}
                                                            >
                                                                <Plus size={15} />
                                                                Adjust
                                                            </button>

                                                            <button
                                                                className="stock-history-button"
                                                                onClick={() => openHistoryModal(product)}
                                                                title="View stock history"
                                                            >
                                                                <History size={17} />
                                                            </button>

                                                        </div>
                                                    </td>

                                                </tr>
                                            );
                                        })

                                    ) : (

                                        <tr>
                                            <td colSpan="6" className="inventory-empty">
                                                <ClipboardList size={35} />
                                                <h3>No products found</h3>
                                                <p>Try changing your search or filter.</p>
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

            {/* STOCK ADJUSTMENT MODAL */}
            {adjustModal && selectedProduct && (

                <div className="inventory-modal-overlay">

                    <div className="inventory-modal">

                        <div className="inventory-modal-header">

                            <div>
                                <span>INVENTORY UPDATE</span>
                                <h2>Adjust Stock</h2>
                            </div>

                            <button
                                className="modal-close"
                                onClick={closeAdjustModal}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <div className="adjust-product-info">

                            <div className="inventory-product-image">
                                {selectedProduct.image ? (
                                    <img
                                        src={selectedProduct.image}
                                        alt={selectedProduct.product_name}
                                    />
                                ) : (
                                    <Package size={23} />
                                )}
                            </div>

                            <div>
                                <h4>{selectedProduct.product_name}</h4>
                                <p>
                                    Current Stock: <strong>{selectedProduct.stock} units</strong>
                                </p>
                            </div>

                        </div>

                        <form onSubmit={handleStockAdjustment}>

                            <label>Adjustment Type</label>

                            <div className="adjustment-options">

                                <button
                                    type="button"
                                    className={adjustment.action === 'ADD' ? 'selected add-option' : ''}
                                    onClick={() => setAdjustment({
                                        ...adjustment,
                                        action: 'ADD'
                                    })}
                                >
                                    <Plus size={17} />
                                    Add Stock
                                </button>

                                <button
                                    type="button"
                                    className={adjustment.action === 'REMOVE' ? 'selected remove-option' : ''}
                                    onClick={() => setAdjustment({
                                        ...adjustment,
                                        action: 'REMOVE'
                                    })}
                                >
                                    <Minus size={17} />
                                    Remove Stock
                                </button>

                            </div>

                            <label htmlFor="stockQuantity">
                                Quantity
                            </label>

                            <input
                                id="stockQuantity"
                                type="number"
                                min="1"
                                step="1"
                                placeholder="Enter quantity"
                                value={adjustment.quantity}
                                onChange={(e) => setAdjustment({
                                    ...adjustment,
                                    quantity: e.target.value
                                })}
                                required
                            />

                            <label htmlFor="stockNote">
                                Note (Optional)
                            </label>

                            <textarea
                                id="stockNote"
                                rows="3"
                                placeholder="Example: New stock received from supplier"
                                value={adjustment.note}
                                onChange={(e) => setAdjustment({
                                    ...adjustment,
                                    note: e.target.value
                                })}
                            />

                            {message && (
                                <div className="adjustment-error">
                                    <AlertTriangle size={16} />
                                    {message}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="save-stock-button"
                                disabled={saving}
                            >
                                {saving ? 'Updating...' : 'Update Stock'}
                            </button>

                        </form>

                    </div>

                </div>

            )}

            {/* STOCK HISTORY MODAL */}
            {historyModal && selectedProduct && (

                <div className="inventory-modal-overlay">

                    <div className="inventory-modal history-modal">

                        <div className="inventory-modal-header">

                            <div>
                                <span>INVENTORY RECORDS</span>
                                <h2>Stock History</h2>
                                <p>{selectedProduct.product_name}</p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={() => {
                                    setHistoryModal(false);
                                    setSelectedProduct(null);
                                }}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        {historyLoading ? (

                            <div className="inventory-loading">
                                <RefreshCw className="loading-icon" />
                                <p>Loading stock history...</p>
                            </div>

                        ) : history.length > 0 ? (

                            <div className="stock-history-list">

                                {history.map((item) => (

                                    <div className="stock-history-item" key={item._id}>

                                        <div className={`history-icon ${item.type === 'ADD' ? 'history-add' : 'history-remove'}`}>
                                            {item.type === 'ADD'
                                                ? <Plus size={19} />
                                                : <Minus size={19} />
                                            }
                                        </div>

                                        <div className="history-details">

                                            <h4>
                                                {item.type === 'ADD'
                                                    ? 'Stock Added'
                                                    : 'Stock Removed'}
                                            </h4>

                                            <p>{item.note || 'No note provided'}</p>

                                            <span>{formatDate(item.createdAt)}</span>

                                            {item.adjustedBy && (
                                                <small>
                                                    By: {item.adjustedBy.first_name || 'Administrator'}
                                                    {' '}
                                                    {item.adjustedBy.last_name || ''}
                                                </small>
                                            )}

                                        </div>

                                        <div className="history-quantity">
                                            <strong className={item.type === 'ADD' ? 'positive-stock' : 'negative-stock'}>
                                                {item.type === 'ADD' ? '+' : '-'}{item.quantity}
                                            </strong>

                                            <span>
                                                {item.previousStock} → {item.newStock}
                                            </span>
                                        </div>

                                    </div>

                                ))}

                            </div>

                        ) : (

                            <div className="inventory-empty history-empty">
                                <History size={35} />
                                <h3>No stock history</h3>
                                <p>No manual stock adjustments have been recorded for this product.</p>
                            </div>

                        )}

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminInventory;