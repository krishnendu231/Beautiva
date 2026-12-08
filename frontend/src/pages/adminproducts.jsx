import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Plus,
    Pencil,
    Trash2,
    X,
    LogOut,
    ImagePlus
} from 'lucide-react';

import { useAuth } from '../context/authcontext';

import './adminproducts.css';
import AdminLogo from '../components/adminlogo';

const API_URL = 'http://localhost:5000/api';

function AdminProducts() {

    const { user, token, logout } = useAuth();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    const initialForm = {
        product_name: '',
        description: '',
        brand: '',
        price: '',
        discount: 0,
        stock: '',
        category: '',
        isActive: true
    };

    const [formData, setFormData] = useState(initialForm);

    const authConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // CLEAN UP TEMPORARY IMAGE PREVIEW
    useEffect(() => {

        if (imagePreview.startsWith('blob:')) {
            return () => URL.revokeObjectURL(imagePreview);
        }

    }, [imagePreview]);

    // FETCH PRODUCTS
    const fetchProducts = async () => {

        try {

            const response = await axios.get(`${API_URL}/products`);

            const data = response.data;

            setProducts(
                Array.isArray(data)
                    ? data
                    : data.products || data.data || []
            );

        } catch (err) {

            console.error('Products error:', err);
            setError('Unable to load products.');

        } finally {

            setLoading(false);

        }

    };

    // FETCH CATEGORIES
    const fetchCategories = async () => {

        try {

            const response = await axios.get(`${API_URL}/categories`);

            const data = response.data;

            setCategories(
                Array.isArray(data)
                    ? data
                    : data.categories || data.data || []
            );

        } catch (err) {

            console.error('Categories error:', err);

        }

    };

    useEffect(() => {

        if (token) {
            fetchProducts();
            fetchCategories();
        }

    }, [token]);

    // HANDLE TEXT INPUTS
    const handleChange = (e) => {

        const { name, value, type, checked } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

    };

    // HANDLE IMAGE SELECTION
    const handleImageChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        setError('');
        setSuccess('');

        if (!file.type.startsWith('image/')) {

            setError('Please select a valid image file.');

            e.target.value = '';
            return;

        }

        if (file.size > 5 * 1024 * 1024) {

            setError('Image size must be less than 5 MB.');

            e.target.value = '';
            return;

        }

        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));

    };

    // OPEN ADD FORM
    const openAddForm = () => {

        setEditingId(null);
        setFormData(initialForm);

        setSelectedImage(null);
        setImagePreview('');

        setShowForm(true);

        setError('');
        setSuccess('');

    };

    // OPEN EDIT FORM
    const handleEdit = (product) => {

        setEditingId(product._id);

        setFormData({
            product_name: product.product_name || '',
            description: product.description || '',
            brand: product.brand || '',
            price: product.price ?? '',
            discount: product.discount ?? 0,
            stock: product.stock ?? '',
            category: product.category?._id || product.category || '',
            isActive: product.isActive !== false
        });

        setSelectedImage(null);
        setImagePreview(product.image || '');

        setShowForm(true);

        setError('');
        setSuccess('');

    };

    // ADD / UPDATE PRODUCT
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        setSaving(true);

        try {

            const productData = new FormData();

            productData.append('product_name', formData.product_name.trim());
            productData.append('description', formData.description.trim());
            productData.append('brand', formData.brand.trim());

            productData.append('price', Number(formData.price));
            productData.append('discount', Number(formData.discount));
            productData.append('stock', Number(formData.stock));

            productData.append('category', formData.category);
            productData.append('isActive', String(formData.isActive));

            // Upload only when a new image is selected.
            if (selectedImage) {
                productData.append('image', selectedImage);
            }

            if (editingId) {

                await axios.put(
                    `${API_URL}/products/${editingId}`,
                    productData,
                    authConfig
                );

                setSuccess('Product updated successfully!');

            } else {

                await axios.post(
                    `${API_URL}/products/add`,
                    productData,
                    authConfig
                );

                setSuccess('Product added successfully!');

            }

            setFormData(initialForm);

            setSelectedImage(null);
            setImagePreview('');

            setEditingId(null);
            setShowForm(false);

            await fetchProducts();

        } catch (err) {

            console.error('Product save error:', err);

            setError(
                err.response?.data?.message ||
                'Something went wrong while saving the product.'
            );

        } finally {

            setSaving(false);

        }

    };

    // DELETE PRODUCT
    const handleDelete = async (productId) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this product?'
        );

        if (!confirmDelete) return;

        try {

            await axios.delete(
                `${API_URL}/products/${productId}`,
                authConfig
            );

            setSuccess('Product deleted successfully!');

            await fetchProducts();

        } catch (err) {

            console.error('Delete error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to delete product.'
            );

        }

    };

    // CLOSE FORM
    const closeForm = () => {

        setShowForm(false);
        setEditingId(null);

        setFormData(initialForm);

        setSelectedImage(null);
        setImagePreview('');

        setError('');

    };

    // LOGOUT
    const handleLogout = () => {

        logout();

        window.location.href = '/login';

    };

    if (!token || user?.role !== 'admin') {

        return (
            <div className="admin-access-denied">
                <h2>Access Denied</h2>
                <p>Only administrators can access this page.</p>
                <Link to="/">Return Home</Link>
            </div>
        );

    }

    return (

        <div className="admin-products-layout">

            {/* SIDEBAR */}
            <aside className="admin-products-sidebar">

                <div className="admin-sidebar-logo">
                    <AdminLogo />
                </div>

                <div className="admin-sidebar-profile">

                    <div className="admin-profile-avatar">
                        {user?.first_name?.charAt(0) || 'A'}
                    </div>

                    <div>
                        <h4>{user?.first_name} {user?.last_name}</h4>
                        <p>Administrator</p>
                    </div>

                </div>

                <nav className="admin-sidebar-menu">

                    <Link to="/admin/dashboard">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/admin/products" className="active">
                        <Package size={19} />
                        Products
                    </Link>

                    <Link to="/admin/orders">
                        <ShoppingCart size={19} />
                        Orders
                    </Link>

                    <Link to="/admin/customers">
                        <Users size={19} />
                        Customers
                    </Link>

                </nav>

                <button
                    className="admin-sidebar-logout"
                    onClick={handleLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-products-main">

                <div className="admin-products-header">

                    <div>

                        <p className="admin-breadcrumb">
                            Dashboard / Products
                        </p>

                        <h1>Product Management</h1>

                        <p>Manage your Beautiva product inventory.</p>

                    </div>

                    <button
                        className="admin-add-product-btn"
                        onClick={openAddForm}
                    >
                        <Plus size={19} />
                        Add Product
                    </button>

                </div>

                {/* MESSAGES */}
                {error && (
                    <div className="admin-message error-message">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="admin-message success-message">
                        {success}
                    </div>
                )}

                {/* PRODUCT FORM */}
                {showForm && (

                    <div className="admin-product-form-card">

                        <div className="admin-form-heading">

                            <h2>
                                {editingId ? 'Edit Product' : 'Add New Product'}
                            </h2>

                            <button
                                type="button"
                                onClick={closeForm}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="admin-form-grid">

                                <div className="admin-form-group">

                                    <label>Product Name *</label>

                                    <input
                                        type="text"
                                        name="product_name"
                                        value={formData.product_name}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="admin-form-group">

                                    <label>Brand *</label>

                                    <input
                                        type="text"
                                        name="brand"
                                        value={formData.brand}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="admin-form-group">

                                    <label>Price (₹) *</label>

                                    <input
                                        type="number"
                                        name="price"
                                        min="0"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="admin-form-group">

                                    <label>Discount (%)</label>

                                    <input
                                        type="number"
                                        name="discount"
                                        min="0"
                                        max="100"
                                        value={formData.discount}
                                        onChange={handleChange}
                                    />

                                </div>

                                <div className="admin-form-group">

                                    <label>Stock *</label>

                                    <input
                                        type="number"
                                        name="stock"
                                        min="0"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="admin-form-group">

                                    <label>Category *</label>

                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                    >

                                        <option value="">
                                            Select Category
                                        </option>

                                        {categories.map(category => (

                                            <option
                                                key={category._id}
                                                value={category._id}
                                            >
                                                {category.category_name}
                                            </option>

                                        ))}

                                    </select>

                                </div>

                                {/* CLOUDINARY IMAGE UPLOAD */}
                                <div className="admin-form-group full-width">

                                    <label>Product Image</label>

                                    <div className="cloudinary-upload-box">

                                        <input
                                            type="file"
                                            id="product-image"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />

                                        <label
                                            htmlFor="product-image"
                                            className="cloudinary-upload-label"
                                        >

                                            <ImagePlus size={30} />

                                            <span>
                                                Choose Product Image
                                            </span>

                                            <small>
                                                JPG, PNG, WEBP — Maximum 5 MB
                                            </small>

                                        </label>

                                    </div>

                                    {imagePreview && (

                                        <div className="product-image-preview">

                                            <img
                                                src={imagePreview}
                                                alt="Product preview"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedImage(null);
                                                    setImagePreview('');
                                                }}
                                            >
                                                <X size={17} />
                                                Remove Image
                                            </button>

                                        </div>

                                    )}

                                    {editingId && !selectedImage && imagePreview && (

                                        <small>
                                            Current image will be retained unless you select another image.
                                        </small>

                                    )}

                                </div>

                                <div className="admin-form-group full-width">

                                    <label>Description *</label>

                                    <textarea
                                        name="description"
                                        rows="4"
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="admin-form-group full-width admin-active-checkbox">

                                    <label>

                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={formData.isActive}
                                            onChange={handleChange}
                                        />

                                        Product is Active

                                    </label>

                                </div>

                            </div>

                            <div className="admin-form-actions">

                                <button
                                    type="button"
                                    className="admin-cancel-btn"
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Uploading...'
                                        : editingId
                                            ? 'Update Product'
                                            : 'Save Product'
                                    }
                                </button>

                            </div>

                        </form>

                    </div>

                )}

                {/* PRODUCTS TABLE */}
                <div className="admin-products-table-card">

                    <div className="admin-table-heading">

                        <h2>All Products</h2>

                        <span>{products.length} Products</span>

                    </div>

                    {loading ? (

                        <p className="admin-products-loading">
                            Loading products...
                        </p>

                    ) : products.length === 0 ? (

                        <div className="admin-products-empty">

                            <Package size={40} />

                            <h3>No Products Found</h3>

                            <p>Start by adding your first product.</p>

                        </div>

                    ) : (

                        <div className="admin-table-responsive">

                            <table className="admin-products-table">

                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Brand</th>
                                        <th>Price</th>
                                        <th>Discount</th>
                                        <th>Stock</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {products.map(product => (

                                        <tr key={product._id}>

                                            <td>

                                                <div className="admin-product-info">

                                                    {product.image ? (

                                                        <img
                                                            src={product.image}
                                                            alt={product.product_name}
                                                        />

                                                    ) : (

                                                        <div className="admin-product-placeholder">
                                                            <Package size={22} />
                                                        </div>

                                                    )}

                                                    <span>
                                                        {product.product_name}
                                                    </span>

                                                </div>

                                            </td>

                                            <td>{product.brand}</td>

                                            <td>
                                                ₹{Number(product.price).toLocaleString('en-IN')}
                                            </td>

                                            <td>{product.discount || 0}%</td>

                                            <td>

                                                <span className={
                                                    product.stock <= 5
                                                        ? 'stock-low'
                                                        : 'stock-normal'
                                                }>
                                                    {product.stock}
                                                </span>

                                            </td>

                                            <td>

                                                <span className={
                                                    product.isActive
                                                        ? 'product-active'
                                                        : 'product-inactive'
                                                }>
                                                    {product.isActive ? 'Active' : 'Inactive'}
                                                </span>

                                            </td>

                                            <td>

                                                <div className="admin-product-actions">

                                                    <button
                                                        className="edit-product-btn"
                                                        onClick={() => handleEdit(product)}
                                                        title="Edit Product"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="delete-product-btn"
                                                        onClick={() => handleDelete(product._id)}
                                                        title="Delete Product"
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

        </div>

    );

}

export default AdminProducts;