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
    Tags,
    FolderOpen
} from 'lucide-react';

import { useAuth } from '../context/authcontext';

import './admincategories.css';
import AdminLogo from '../components/adminlogo';

const API_URL = 'http://localhost:5000/api/categories';

function AdminCategories() {

    const { token, logout } = useAuth();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    const [formData, setFormData] = useState({
        category_name: '',
        description: '',
        isActive: true
    });

    const authConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // FETCH CATEGORIES
    const fetchCategories = async () => {

        try {

            setLoading(true);

            const response = await axios.get(API_URL);

            setCategories(response.data.data || []);

        } catch (err) {

            console.error('Category Fetch Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load categories.'
            );

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // HANDLE INPUT
    const handleChange = (e) => {

        const { name, value, type, checked } = e.target;

        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    // HANDLE IMAGE
    const handleImageChange = (e) => {

        const file = e.target.files[0];

        if (!file) return;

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

        setError('');
        setImageFile(file);

        setImagePreview(URL.createObjectURL(file));
    };

    // RESET FORM
    const resetForm = () => {

        setFormData({
            category_name: '',
            description: '',
            isActive: true
        });

        setImageFile(null);
        setImagePreview('');
        setEditingId(null);
        setShowForm(false);
        setError('');
    };

    // OPEN ADD FORM
    const handleAdd = () => {

        resetForm();
        setShowForm(true);
    };

    // OPEN EDIT FORM
    const handleEdit = (category) => {

        setEditingId(category._id);

        setFormData({
            category_name: category.category_name || '',
            description: category.description || '',
            isActive: category.isActive !== false
        });

        setImageFile(null);
        setImagePreview(category.image || '');
        setError('');
        setShowForm(true);
    };

    // SAVE CATEGORY
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setSaving(true);
            setError('');
            setSuccess('');

            const data = new FormData();

            data.append('category_name', formData.category_name);
            data.append('description', formData.description);
            data.append('isActive', formData.isActive);

            if (imageFile) {
                data.append('image', imageFile);
            }

            if (editingId) {

                await axios.put(
                    `${API_URL}/${editingId}`,
                    data,
                    authConfig
                );

                setSuccess('Category updated successfully!');

            } else {

                await axios.post(
                    API_URL,
                    data,
                    authConfig
                );

                setSuccess('Category added successfully!');

            }

            resetForm();
            await fetchCategories();

        } catch (err) {

            console.error('Category Save Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to save category.'
            );

        } finally {

            setSaving(false);

        }
    };

    // DELETE CATEGORY
    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            'Are you sure you want to delete this category? Products assigned to it may be affected.'
        );

        if (!confirmed) return;

        try {

            setError('');
            setSuccess('');

            await axios.delete(
                `${API_URL}/${id}`,
                authConfig
            );

            setSuccess('Category deleted successfully!');

            await fetchCategories();

        } catch (err) {

            console.error('Category Delete Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to delete category.'
            );

        }
    };

    // TOGGLE CATEGORY STATUS
    const handleToggleStatus = async (category) => {

        try {

            const data = new FormData();

            data.append('isActive', !category.isActive);

            await axios.put(
                `${API_URL}/${category._id}`,
                data,
                authConfig
            );

            setSuccess('Category status updated successfully!');

            await fetchCategories();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Unable to update category status.'
            );

        }
    };

    return (

        <div className="admin-category-page">

            {/* SIDEBAR */}
            <aside className="category-admin-sidebar">

                <div className="category-admin-logo">
                    <AdminLogo />
                    <p>ADMIN PANEL</p>
                </div>

                <nav className="category-admin-navigation">

                    <Link to="/admin/dashboard">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/admin/products">
                        <Package size={19} />
                        Products
                    </Link>

                    <Link to="/admin/brands">
                        <Tags size={19} />
                        Brands
                    </Link>

                    <Link
                        to="/admin/categories"
                        className="active"
                    >
                        <FolderOpen size={19} />
                        Categories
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
                    className="category-admin-logout"
                    onClick={logout}
                >
                    <LogOut size={19} />
                    Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}
            <main className="category-admin-main">

                <header className="category-admin-header">

                    <div>
                        <h1>Category Management</h1>
                        <p>Organize your Beautiva product categories.</p>
                    </div>

                    <button
                        className="category-add-btn"
                        onClick={handleAdd}
                    >
                        <Plus size={19} />
                        Add Category
                    </button>

                </header>

                {/* MESSAGES */}
                {error && (
                    <div className="category-message error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="category-message success">
                        {success}
                    </div>
                )}

                {/* CATEGORY FORM */}
                {showForm && (

                    <section className="category-form-card">

                        <div className="category-form-heading">

                            <h2>
                                {editingId ? 'Edit Category' : 'Add New Category'}
                            </h2>

                            <button
                                type="button"
                                onClick={resetForm}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="category-form-grid">

                                <div className="category-form-group">

                                    <label>Category Name *</label>

                                    <input
                                        type="text"
                                        name="category_name"
                                        value={formData.category_name}
                                        onChange={handleChange}
                                        placeholder="Enter category name"
                                        required
                                    />

                                </div>

                                <div className="category-form-group">

                                    <label>Description *</label>

                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Enter category description"
                                        rows="4"
                                        required
                                    />

                                </div>

                                <div className="category-form-group">

                                    <label>Category Image</label>

                                    <label className="category-upload-box">

                                        <ImagePlus size={28} />

                                        <span>
                                            Click to upload category image
                                        </span>

                                        <small>JPG, PNG or WEBP · Maximum 5 MB</small>

                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />

                                    </label>

                                    {imagePreview && (

                                        <div className="category-image-preview">

                                            <img
                                                src={imagePreview}
                                                alt="Category preview"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImageFile(null);
                                                    setImagePreview('');
                                                }}
                                            >
                                                Remove Preview
                                            </button>

                                        </div>

                                    )}

                                </div>

                                <div className="category-form-group category-checkbox">

                                    <label>
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={formData.isActive}
                                            onChange={handleChange}
                                        />

                                        Active Category
                                    </label>

                                </div>

                            </div>

                            <div className="category-form-actions">

                                <button
                                    type="button"
                                    className="category-cancel-btn"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="category-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingId
                                            ? 'Update Category'
                                            : 'Create Category'}
                                </button>

                            </div>

                        </form>

                    </section>

                )}

                {/* CATEGORY LIST */}
                <section className="category-list-card">

                    <div className="category-list-heading">

                        <div>
                            <h2>All Categories</h2>
                            <p>
                                {categories.length} categories available
                            </p>
                        </div>

                    </div>

                    {loading ? (

                        <p className="category-loading">
                            Loading categories...
                        </p>

                    ) : categories.length === 0 ? (

                        <div className="category-empty">
                            <FolderOpen size={45} />
                            <h3>No categories found</h3>
                            <p>Add your first category to get started.</p>
                        </div>

                    ) : (

                        <div className="category-table-wrapper">

                            <table className="category-admin-table">

                                <thead>
                                    <tr>
                                        <th>Image</th>
                                        <th>Category</th>
                                        <th>Description</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {categories.map((category) => (

                                        <tr key={category._id}>

                                            <td>

                                                <div className="category-table-image">

                                                    {category.image ? (

                                                        <img
                                                            src={category.image}
                                                            alt={category.category_name}
                                                        />

                                                    ) : (

                                                        <FolderOpen size={23} />

                                                    )}

                                                </div>

                                            </td>

                                            <td>
                                                <strong>
                                                    {category.category_name}
                                                </strong>
                                            </td>

                                            <td className="category-description-cell">
                                                {category.description}
                                            </td>

                                            <td>

                                                <button
                                                    className={`category-status ${category.isActive ? 'active' : 'inactive'}`}
                                                    onClick={() => handleToggleStatus(category)}
                                                >
                                                    {category.isActive ? 'Active' : 'Inactive'}
                                                </button>

                                            </td>

                                            <td>

                                                <div className="category-action-buttons">

                                                    <button
                                                        className="category-edit-btn"
                                                        onClick={() => handleEdit(category)}
                                                        title="Edit category"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="category-delete-btn"
                                                        onClick={() => handleDelete(category._id)}
                                                        title="Delete category"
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

                </section>

            </main>

        </div>

    );
}

export default AdminCategories;