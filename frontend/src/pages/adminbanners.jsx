import { useEffect, useState } from 'react';
import axios from 'axios';
import {
    Plus,
    Pencil,
    Trash2,
    Eye,
    EyeOff,
    Image,
    X,
    Save,
    RefreshCw
} from 'lucide-react';

import Navbar from '../components/navbar';
import Footer from '../components/footer';
import AdminLogo from '../components/adminlogo';

import './adminbanners.css';

const API_URL = 'http://localhost:5000/api/banners';

function AdminBanners() {

    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        subtitle: '',
        description: '',
        image: '',
        buttonText: 'Shop Now',
        buttonLink: '/products',
        isActive: true,
        displayOrder: 0
    });

    const getConfig = () => {
        const token = localStorage.getItem('token');

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    };

    // FETCH ALL BANNERS
    const fetchBanners = async () => {
        try {
            setLoading(true);

            const response = await axios.get(API_URL, getConfig());

            setBanners(response.data.banners || []);

        } catch (error) {
            console.error('Fetch banners error:', error);
            alert(error.response?.data?.message || 'Unable to fetch banners.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBanners();
    }, []);

    // HANDLE INPUT
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    // RESET FORM
    const resetForm = () => {
        setFormData({
            title: '',
            subtitle: '',
            description: '',
            image: '',
            buttonText: 'Shop Now',
            buttonLink: '/products',
            isActive: true,
            displayOrder: 0
        });

        setEditingId(null);
        setShowForm(false);
    };

    // OPEN ADD FORM
    const handleAdd = () => {
        resetForm();
        setShowForm(true);
    };

    // OPEN EDIT FORM
    const handleEdit = (banner) => {
        setFormData({
            title: banner.title || '',
            subtitle: banner.subtitle || '',
            description: banner.description || '',
            image: banner.image || '',
            buttonText: banner.buttonText || 'Shop Now',
            buttonLink: banner.buttonLink || '/products',
            isActive: banner.isActive ?? true,
            displayOrder: banner.displayOrder ?? 0
        });

        setEditingId(banner._id);
        setShowForm(true);
    };

    // CREATE OR UPDATE BANNER
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.trim() || !formData.image.trim()) {
            alert('Banner title and image URL are required.');
            return;
        }

        const payload = {
            ...formData,
            title: formData.title.trim(),
            image: formData.image.trim(),
            displayOrder: Number(formData.displayOrder)
        };

        try {
            if (editingId) {
                await axios.put(
                    `${API_URL}/${editingId}`,
                    payload,
                    getConfig()
                );

                alert('Banner updated successfully!');
            } else {
                await axios.post(
                    API_URL,
                    payload,
                    getConfig()
                );

                alert('Banner created successfully!');
            }

            resetForm();
            fetchBanners();

        } catch (error) {
            console.error('Save banner error:', error);
            alert(error.response?.data?.message || 'Unable to save banner.');
        }
    };

    // TOGGLE BANNER STATUS
    const handleToggle = async (id) => {
        try {
            await axios.patch(
                `${API_URL}/${id}/toggle`,
                {},
                getConfig()
            );

            fetchBanners();

        } catch (error) {
            console.error('Toggle banner error:', error);
            alert(error.response?.data?.message || 'Unable to change banner status.');
        }
    };

    // DELETE BANNER
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this banner?'
        );

        if (!confirmDelete) return;

        try {
            await axios.delete(
                `${API_URL}/${id}`,
                getConfig()
            );

            alert('Banner deleted successfully!');
            fetchBanners();

        } catch (error) {
            console.error('Delete banner error:', error);
            alert(error.response?.data?.message || 'Unable to delete banner.');
        }
    };

    return (
        <>
            <Navbar />

            <div className="admin-banners-page">

                <div className="admin-banners-header">
                    <div>
                        <AdminLogo />
                        <span className="admin-banners-label">
                            ADMIN PANEL
                        </span>

                        <h1>Banner Management</h1>

                        <p>
                            Manage the promotional banners displayed on your
                            Beautiva homepage.
                        </p>
                    </div>

                    <button
                        className="add-banner-btn"
                        onClick={handleAdd}
                    >
                        <Plus size={18} />
                        Add New Banner
                    </button>
                </div>

                {/* STATISTICS */}
                <div className="banner-stats">

                    <div className="banner-stat-card">
                        <Image size={25} />
                        <div>
                            <h3>{banners.length}</h3>
                            <p>Total Banners</p>
                        </div>
                    </div>

                    <div className="banner-stat-card">
                        <Eye size={25} />
                        <div>
                            <h3>
                                {banners.filter(b => b.isActive).length}
                            </h3>
                            <p>Active Banners</p>
                        </div>
                    </div>

                    <div className="banner-stat-card">
                        <EyeOff size={25} />
                        <div>
                            <h3>
                                {banners.filter(b => !b.isActive).length}
                            </h3>
                            <p>Inactive Banners</p>
                        </div>
                    </div>

                </div>

                {/* FORM */}
                {showForm && (
                    <div className="banner-form-card">

                        <div className="banner-form-header">
                            <h2>
                                {editingId ? 'Edit Banner' : 'Create New Banner'}
                            </h2>

                            <button onClick={resetForm}>
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="banner-form-grid">

                                <div className="banner-form-group">
                                    <label>Banner Title *</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        placeholder="Glow Like Never Before"
                                        required
                                    />
                                </div>

                                <div className="banner-form-group">
                                    <label>Subtitle</label>
                                    <input
                                        type="text"
                                        name="subtitle"
                                        value={formData.subtitle}
                                        onChange={handleChange}
                                        placeholder="Discover Your Beauty"
                                    />
                                </div>

                                <div className="banner-form-group full-width">
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="Write a short banner description..."
                                        rows="3"
                                    />
                                </div>

                                <div className="banner-form-group full-width">
                                    <label>Banner Image URL *</label>
                                    <input
                                        type="url"
                                        name="image"
                                        value={formData.image}
                                        onChange={handleChange}
                                        placeholder="https://example.com/banner.jpg"
                                        required
                                    />
                                </div>

                                <div className="banner-form-group">
                                    <label>Button Text</label>
                                    <input
                                        type="text"
                                        name="buttonText"
                                        value={formData.buttonText}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="banner-form-group">
                                    <label>Button Link</label>
                                    <input
                                        type="text"
                                        name="buttonLink"
                                        value={formData.buttonLink}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="banner-form-group">
                                    <label>Display Order</label>
                                    <input
                                        type="number"
                                        name="displayOrder"
                                        value={formData.displayOrder}
                                        onChange={handleChange}
                                        min="0"
                                    />
                                </div>

                                <div className="banner-form-group banner-active-field">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={formData.isActive}
                                            onChange={handleChange}
                                        />
                                        Active Banner
                                    </label>
                                </div>

                            </div>

                            {/* IMAGE PREVIEW */}
                            {formData.image && (
                                <div className="banner-image-preview">
                                    <p>Image Preview</p>
                                    <img
                                        src={formData.image}
                                        alt="Banner preview"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                        onLoad={(e) => {
                                            e.currentTarget.style.display = 'block';
                                        }}
                                    />
                                </div>
                            )}

                            <div className="banner-form-actions">

                                <button
                                    type="button"
                                    className="cancel-banner-btn"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-banner-btn"
                                >
                                    <Save size={17} />
                                    {editingId ? 'Update Banner' : 'Create Banner'}
                                </button>

                            </div>

                        </form>
                    </div>
                )}

                {/* BANNER LIST */}
                <div className="banner-list-header">
                    <h2>All Banners</h2>

                    <button
                        className="refresh-banner-btn"
                        onClick={fetchBanners}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="banner-loading">
                        Loading banners...
                    </div>
                ) : banners.length === 0 ? (
                    <div className="banner-empty">
                        <Image size={45} />
                        <h3>No banners found</h3>
                        <p>Create your first homepage banner.</p>
                    </div>
                ) : (

                    <div className="banner-list">

                        {banners.map((banner) => (

                            <div className="admin-banner-card" key={banner._id}>

                                <div className="admin-banner-image">
                                    <img
                                        src={banner.image}
                                        alt={banner.title}
                                    />
                                </div>

                                <div className="admin-banner-info">

                                    <div className="admin-banner-title-row">
                                        <h3>{banner.title}</h3>

                                        <span className={
                                            banner.isActive
                                                ? 'banner-status active'
                                                : 'banner-status inactive'
                                        }>
                                            {banner.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>

                                    <p>{banner.subtitle || 'No subtitle'}</p>

                                    <small>
                                        Display Order: {banner.displayOrder ?? 0}
                                    </small>

                                    <div className="admin-banner-actions">

                                        <button
                                            className="edit-banner-btn"
                                            onClick={() => handleEdit(banner)}
                                        >
                                            <Pencil size={15} />
                                            Edit
                                        </button>

                                        <button
                                            className="toggle-banner-btn"
                                            onClick={() => handleToggle(banner._id)}
                                        >
                                            {banner.isActive ? (
                                                <>
                                                    <EyeOff size={15} />
                                                    Deactivate
                                                </>
                                            ) : (
                                                <>
                                                    <Eye size={15} />
                                                    Activate
                                                </>
                                            )}
                                        </button>

                                        <button
                                            className="delete-banner-btn"
                                            onClick={() => handleDelete(banner._id)}
                                        >
                                            <Trash2 size={15} />
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>
                )}

            </div>

            <Footer />
        </>
    );
}

export default AdminBanners;