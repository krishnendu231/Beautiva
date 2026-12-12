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

    // MULTIPLE IMAGE STATES
    const [imageFiles, setImageFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [existingImages, setExistingImages] = useState([]);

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


    // HANDLE MULTIPLE IMAGE SELECTION
    const handleImageChange = (e) => {

        const selectedFiles = Array.from(e.target.files || []);

        if (!selectedFiles.length) return;

        setError('');

        const validFiles = [];

        for (const file of selectedFiles) {

            if (!file.type.startsWith('image/')) {

                setError(`${file.name} is not a valid image.`);
                continue;

            }

            if (file.size > 5 * 1024 * 1024) {

                setError(`${file.name} exceeds the 5 MB limit.`);
                continue;

            }

            validFiles.push(file);

        }

        const totalImages = imageFiles.length + validFiles.length;

        if (totalImages > 10) {

            setError('You can upload a maximum of 10 new images at once.');
            e.target.value = '';
            return;

        }

        const newPreviews = validFiles.map(file => ({
            file,
            preview: URL.createObjectURL(file)
        }));

        setImageFiles(previous => [
            ...previous,
            ...validFiles
        ]);

        setImagePreviews(previous => [
            ...previous,
            ...newPreviews
        ]);

        e.target.value = '';

    };


    // REMOVE SELECTED IMAGE
    const removeSelectedImage = (index) => {

        const preview = imagePreviews[index];

        if (preview?.preview) {
            URL.revokeObjectURL(preview.preview);
        }

        setImageFiles(previous =>
            previous.filter((_, i) => i !== index)
        );

        setImagePreviews(previous =>
            previous.filter((_, i) => i !== index)
        );

    };


    // RESET FORM
    const resetForm = () => {

        imagePreviews.forEach(item => {
            URL.revokeObjectURL(item.preview);
        });

        setFormData({
            category_name: '',
            description: '',
            isActive: true
        });

        setImageFiles([]);
        setImagePreviews([]);
        setExistingImages([]);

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

        setImageFiles([]);
        setImagePreviews([]);

        // SUPPORT OLD AND NEW IMAGE FORMAT
        const savedImages = category.images?.length
            ? category.images
            : category.image
                ? [{
                    url: category.image,
                    publicId: category.imagePublicId || ''
                }]
                : [];

        setExistingImages(savedImages);

        setError('');
        setSuccess('');
        setShowForm(true);

    };


    // SAVE CATEGORY
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setSaving(true);
            setError('');
            setSuccess('');

            // REQUIRE AT LEAST TWO IMAGES WHEN CREATING
            if (!editingId && imageFiles.length < 2) {

                setError(
                    'Please select at least 2 images for the category.'
                );

                setSaving(false);
                return;

            }

            const data = new FormData();

            data.append('category_name', formData.category_name);
            data.append('description', formData.description);
            data.append('isActive', formData.isActive);

            // APPEND ALL SELECTED IMAGES
            imageFiles.forEach(file => {
                data.append('images', file);
            });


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
                                {editingId
                                    ? 'Edit Category'
                                    : 'Add New Category'}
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

                                {/* CATEGORY NAME */}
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


                                {/* DESCRIPTION */}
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


                                {/* EXISTING IMAGES */}
                                {existingImages.length > 0 && (

                                    <div className="category-form-group">

                                        <label>
                                            Previously Uploaded Images
                                        </label>

                                        <div className="category-multiple-preview">

                                            {existingImages.map((image, index) => (

                                                <div
                                                    className="category-preview-item"
                                                    key={image.publicId || image.url || index}
                                                >

                                                    <img
                                                        src={image.url}
                                                        alt={`Category ${index + 1}`}
                                                    />

                                                    <span>Saved</span>

                                                </div>

                                            ))}

                                        </div>

                                        <small>
                                            Existing images are preserved.
                                            You can upload additional images below.
                                        </small>

                                    </div>

                                )}


                                {/* MULTIPLE IMAGE UPLOAD */}
                                <div className="category-form-group">

                                    <label>Category Images *</label>

                                    <label className="category-upload-box">

                                        <ImagePlus size={30} />

                                        <span>
                                            Click to upload multiple images
                                        </span>

                                        <small>
                                            JPG, PNG or WEBP · Maximum 5 MB each
                                        </small>

                                        <small>
                                            Select up to 10 images at once
                                        </small>

                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            onChange={handleImageChange}
                                        />

                                    </label>


                                    {/* NEW IMAGE PREVIEWS */}
                                    {imagePreviews.length > 0 && (

                                        <div className="category-multiple-preview">

                                            {imagePreviews.map((item, index) => (

                                                <div
                                                    className="category-preview-item"
                                                    key={item.preview}
                                                >

                                                    <img
                                                        src={item.preview}
                                                        alt={`Preview ${index + 1}`}
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeSelectedImage(index)
                                                        }
                                                        title="Remove image"
                                                    >
                                                        <X size={16} />
                                                    </button>

                                                </div>

                                            ))}

                                        </div>

                                    )}

                                    <small>
                                        {imageFiles.length} new image(s) selected
                                    </small>

                                </div>


                                {/* ACTIVE STATUS */}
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


                            {/* FORM ACTIONS */}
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
                                        ? 'Uploading Images...'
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
                                        <th>Images</th>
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

                                                    <img
                                                        src={
                                                            category.images?.[0]?.url ||
                                                            category.image ||
                                                            ''
                                                        }
                                                        alt={category.category_name}
                                                    />

                                                    <small>
                                                        {category.images?.length ||
                                                            (category.image ? 1 : 0)} images
                                                    </small>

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
                                                    onClick={() =>
                                                        handleToggleStatus(category)
                                                    }
                                                >
                                                    {category.isActive
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </button>

                                            </td>


                                            <td>

                                                <div className="category-action-buttons">

                                                    <button
                                                        className="category-edit-btn"
                                                        onClick={() =>
                                                            handleEdit(category)
                                                        }
                                                        title="Edit category"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="category-delete-btn"
                                                        onClick={() =>
                                                            handleDelete(category._id)
                                                        }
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