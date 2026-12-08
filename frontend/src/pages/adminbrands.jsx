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
    ImagePlus,
    Tags
} from 'lucide-react';

import { useAuth } from '../context/authcontext';

import './adminbrands.css';
import AdminLogo from '../components/adminlogo';

const API_URL = 'http://localhost:5000/api/brands';

function AdminBrands() {

    const { user, token, logout } = useAuth();

    const [brands, setBrands] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    const initialForm = {
        brand_name: '',
        description: '',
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

    // FETCH BRANDS
    const fetchBrands = async () => {

        try {

            const response = await axios.get(API_URL);

            setBrands(response.data.brands || []);

        } catch (err) {

            console.error('Brand fetch error:', err);

            setError('Unable to load brands.');

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        if (token) {
            fetchBrands();
        }

    }, [token]);

    // HANDLE INPUT
    const handleChange = (e) => {

        const { name, value, type, checked } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

    };

    // HANDLE IMAGE
    const handleImageChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        setError('');

        if (!file.type.startsWith('image/')) {

            setError('Please select a valid image.');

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
    const handleEdit = (brand) => {

        setEditingId(brand._id);

        setFormData({
            brand_name: brand.brand_name || '',
            description: brand.description || '',
            isActive: brand.isActive !== false
        });

        setSelectedImage(null);
        setImagePreview(brand.logo || '');

        setShowForm(true);

        setError('');
        setSuccess('');

    };

    // ADD / UPDATE BRAND
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        setSaving(true);

        try {

            const brandData = new FormData();

            brandData.append(
                'brand_name',
                formData.brand_name.trim()
            );

            brandData.append(
                'description',
                formData.description.trim()
            );

            brandData.append(
                'isActive',
                String(formData.isActive)
            );

            if (selectedImage) {
                brandData.append('logo', selectedImage);
            }

            if (editingId) {

                await axios.put(
                    `${API_URL}/${editingId}`,
                    brandData,
                    authConfig
                );

                setSuccess('Brand updated successfully!');

            } else {

                await axios.post(
                    `${API_URL}/add`,
                    brandData,
                    authConfig
                );

                setSuccess('Brand added successfully!');

            }

            setFormData(initialForm);

            setSelectedImage(null);
            setImagePreview('');

            setEditingId(null);
            setShowForm(false);

            await fetchBrands();

        } catch (err) {

            console.error('Brand save error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to save brand.'
            );

        } finally {

            setSaving(false);

        }

    };

    // DELETE BRAND
    const handleDelete = async (brandId) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this brand? Its Cloudinary logo will also be deleted.'
        );

        if (!confirmDelete) return;

        try {

            await axios.delete(
                `${API_URL}/${brandId}`,
                authConfig
            );

            setSuccess('Brand deleted successfully!');

            await fetchBrands();

        } catch (err) {

            console.error('Brand delete error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to delete brand.'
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

        <div className="admin-brands-layout">

            {/* SIDEBAR */}
            <aside className="admin-brands-sidebar">

                <div className="admin-brands-logo">
                    <AdminLogo />
                </div>

                <div className="admin-brands-profile">

                    <div className="admin-brands-avatar">
                        {user?.first_name?.charAt(0) || 'A'}
                    </div>

                    <div>
                        <h4>{user?.first_name} {user?.last_name}</h4>
                        <p>Administrator</p>
                    </div>

                </div>

                <nav className="admin-brands-menu">

                    <Link to="/admin/dashboard">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/admin/products">
                        <Package size={19} />
                        Products
                    </Link>

                    <Link to="/admin/brands" className="active">
                        <Tags size={19} />
                        Brands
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
                    className="admin-brands-logout"
                    onClick={handleLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-brands-main">

                <div className="admin-brands-header">

                    <div>

                        <p className="admin-brands-breadcrumb">
                            Dashboard / Brands
                        </p>

                        <h1>Brand Management</h1>

                        <p>
                            Manage your Beautiva beauty brands and logos.
                        </p>

                    </div>

                    <button
                        className="admin-brand-add-btn"
                        onClick={openAddForm}
                    >
                        <Plus size={19} />
                        Add Brand
                    </button>

                </div>

                {/* MESSAGES */}
                {error && (
                    <div className="admin-brand-message error-message">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="admin-brand-message success-message">
                        {success}
                    </div>
                )}

                {/* ADD / EDIT FORM */}
                {showForm && (

                    <div className="admin-brand-form-card">

                        <div className="admin-brand-form-heading">

                            <h2>
                                {editingId ? 'Edit Brand' : 'Add New Brand'}
                            </h2>

                            <button
                                type="button"
                                onClick={closeForm}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="admin-brand-form-grid">

                                <div className="admin-brand-form-group">

                                    <label>Brand Name *</label>

                                    <input
                                        type="text"
                                        name="brand_name"
                                        value={formData.brand_name}
                                        onChange={handleChange}
                                        placeholder="Enter brand name"
                                        required
                                    />

                                </div>

                                <div className="admin-brand-form-group">

                                    <label>Description *</label>

                                    <textarea
                                        name="description"
                                        rows="4"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Enter brand description"
                                        required
                                    />

                                </div>

                                {/* LOGO UPLOAD */}
                                <div className="admin-brand-form-group full-width">

                                    <label>Brand Logo</label>

                                    <div className="admin-brand-upload-box">

                                        <input
                                            type="file"
                                            id="brand-logo"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />

                                        <label
                                            htmlFor="brand-logo"
                                            className="admin-brand-upload-label"
                                        >

                                            <ImagePlus size={32} />

                                            <span>
                                                Choose Brand Logo
                                            </span>

                                            <small>
                                                JPG, PNG, WEBP — Maximum 5 MB
                                            </small>

                                        </label>

                                    </div>

                                    {imagePreview && (

                                        <div className="admin-brand-preview">

                                            <img
                                                src={imagePreview}
                                                alt="Brand logo preview"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedImage(null);
                                                    setImagePreview('');
                                                }}
                                            >
                                                <X size={16} />
                                                Remove Preview
                                            </button>

                                        </div>

                                    )}

                                    {editingId && !selectedImage && imagePreview && (

                                        <small>
                                            The existing logo will remain unless you upload a replacement.
                                        </small>

                                    )}

                                </div>

                                {/* ACTIVE STATUS */}
                                <div className="admin-brand-form-group full-width">

                                    <label className="admin-brand-checkbox">

                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={formData.isActive}
                                            onChange={handleChange}
                                        />

                                        Brand is Active

                                    </label>

                                </div>

                            </div>

                            <div className="admin-brand-form-actions">

                                <button
                                    type="button"
                                    className="admin-brand-cancel-btn"
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-brand-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Uploading...'
                                        : editingId
                                            ? 'Update Brand'
                                            : 'Save Brand'
                                    }
                                </button>

                            </div>

                        </form>

                    </div>

                )}

                {/* BRAND TABLE */}
                <div className="admin-brands-table-card">

                    <div className="admin-brands-table-heading">

                        <h2>All Brands</h2>

                        <span>{brands.length} Brands</span>

                    </div>

                    {loading ? (

                        <p className="admin-brands-loading">
                            Loading brands...
                        </p>

                    ) : brands.length === 0 ? (

                        <div className="admin-brands-empty">

                            <Tags size={42} />

                            <h3>No Brands Found</h3>

                            <p>Add your first beauty brand.</p>

                        </div>

                    ) : (

                        <div className="admin-brands-table-responsive">

                            <table className="admin-brands-table">

                                <thead>

                                    <tr>
                                        <th>Logo</th>
                                        <th>Brand Name</th>
                                        <th>Description</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {brands.map(brand => (

                                        <tr key={brand._id}>

                                            <td>

                                                <div className="admin-brand-table-logo">

                                                    {brand.logo ? (

                                                        <img
                                                            src={brand.logo}
                                                            alt={brand.brand_name}
                                                        />

                                                    ) : (

                                                        <Tags size={24} />

                                                    )}

                                                </div>

                                            </td>

                                            <td>
                                                <strong>{brand.brand_name}</strong>
                                            </td>

                                            <td className="admin-brand-description">
                                                {brand.description}
                                            </td>

                                            <td>

                                                <span className={
                                                    brand.isActive
                                                        ? 'admin-brand-active'
                                                        : 'admin-brand-inactive'
                                                }>
                                                    {brand.isActive ? 'Active' : 'Inactive'}
                                                </span>

                                            </td>

                                            <td>

                                                <div className="admin-brand-actions">

                                                    <button
                                                        className="admin-brand-edit-btn"
                                                        onClick={() => handleEdit(brand)}
                                                        title="Edit Brand"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="admin-brand-delete-btn"
                                                        onClick={() => handleDelete(brand._id)}
                                                        title="Delete Brand"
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

export default AdminBrands;