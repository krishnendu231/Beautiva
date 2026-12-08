import { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, Pencil, Trash2, Star, Plus, X } from 'lucide-react';

import Navbar from '../components/navbar';
import Footer from '../components/footer';

import { useAuth } from '../context/authcontext';

import './address.css';

function Addresses() {

    const { isAuthenticated, token, loading: authLoading } = useAuth();

    const API_URL = 'http://localhost:5000/api/addresses';

    const authConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const initialForm = {
        fullName: '',
        phone: '',
        alternatePhone: '',
        addressLine: '',
        landmark: '',
        city: '',
        state: '',
        pincode: '',
        addressType: 'Home'
    };

    const [addresses, setAddresses] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');


    // FETCH ADDRESSES
    const fetchAddresses = async () => {

        if (!isAuthenticated || !token) {
            setAddresses([]);
            setError('Please login to manage your addresses.');
            setLoading(false);
            return;
        }

        try {

            setLoading(true);
            setError('');

            const response = await axios.get(
                `${API_URL}/`,
                authConfig
            );

            setAddresses(response.data.addresses || []);

        } catch (err) {

            console.error('Address loading error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load addresses.'
            );

        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {

        if (authLoading) return;

        fetchAddresses();

    }, [isAuthenticated, token, authLoading]);


    // HANDLE INPUT
    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

    };


    // OPEN ADD FORM
    const handleAdd = () => {

        setForm(initialForm);
        setEditingId(null);
        setShowForm(true);
        setMessage('');
        setError('');

    };


    // OPEN EDIT FORM
    const handleEdit = (address) => {

        setForm({
            fullName: address.fullName,
            phone: address.phone,
            alternatePhone: address.alternatePhone || '',
            addressLine: address.addressLine,
            landmark: address.landmark || '',
            city: address.city,
            state: address.state,
            pincode: address.pincode,
            addressType: address.addressType
        });

        setEditingId(address._id);
        setShowForm(true);
        setMessage('');
        setError('');

    };


    // SAVE ADDRESS
    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage('');
        setError('');

        try {

            if (editingId) {

                await axios.put(
                    `${API_URL}/${editingId}`,
                    form,
                    authConfig
                );

                setMessage('Address updated successfully!');

            } else {

                await axios.post(
                    `${API_URL}/add`,
                    form,
                    authConfig
                );

                setMessage('Address added successfully!');

            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchAddresses();

        } catch (err) {

            console.error('Save address error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to save address.'
            );

        }

    };


    // DELETE ADDRESS
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this address?'
        );

        if (!confirmDelete) return;

        try {

            await axios.delete(
                `${API_URL}/${id}`,
                authConfig
            );

            setMessage('Address deleted successfully!');

            await fetchAddresses();

        } catch (err) {

            console.error('Delete address error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to delete address.'
            );

        }

    };


    // SET DEFAULT ADDRESS
    const handleDefault = async (id) => {

        try {

            await axios.put(
                `${API_URL}/${id}/default`,
                {},
                authConfig
            );

            setMessage('Default address updated!');

            await fetchAddresses();

        } catch (err) {

            console.error('Default address error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to update default address.'
            );

        }

    };


    if (authLoading || loading) {

        return (
            <p className="address-message">
                Loading addresses...
            </p>
        );

    }


    return (
        <>
            <Navbar />

            <div className="addresses-page">

                <div className="addresses-header">

                    <div>
                        <p>YOUR ACCOUNT</p>
                        <h1>My Addresses</h1>
                        <span>Manage your delivery addresses.</span>
                    </div>

                    {isAuthenticated && (
                        <button
                            className="add-address-btn"
                            onClick={handleAdd}
                        >
                            <Plus size={18} />
                            Add New Address
                        </button>
                    )}

                </div>


                {message && (
                    <div className="address-success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="address-error">
                        {error}
                    </div>
                )}


                {/* ADDRESS FORM */}
                {showForm && (

                    <div className="address-form-container">

                        <div className="address-form-heading">

                            <h2>
                                {editingId ? 'Edit Address' : 'Add New Address'}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={22} />
                            </button>

                        </div>


                        <form onSubmit={handleSubmit}>

                            <div className="address-form-grid">

                                <input
                                    type="text"
                                    name="fullName"
                                    placeholder="Full Name"
                                    value={form.fullName}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    type="tel"
                                    name="phone"
                                    placeholder="Mobile Number"
                                    value={form.phone}
                                    onChange={handleChange}
                                    pattern="[0-9]{10}"
                                    maxLength="10"
                                    required
                                />

                                <input
                                    type="tel"
                                    name="alternatePhone"
                                    placeholder="Alternate Mobile Number"
                                    value={form.alternatePhone}
                                    onChange={handleChange}
                                    maxLength="10"
                                />

                                <input
                                    type="text"
                                    name="addressLine"
                                    placeholder="House No. / Street / Area"
                                    value={form.addressLine}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    type="text"
                                    name="landmark"
                                    placeholder="Landmark (Optional)"
                                    value={form.landmark}
                                    onChange={handleChange}
                                />

                                <input
                                    type="text"
                                    name="city"
                                    placeholder="City"
                                    value={form.city}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    type="text"
                                    name="state"
                                    placeholder="State"
                                    value={form.state}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    type="text"
                                    name="pincode"
                                    placeholder="PIN Code"
                                    value={form.pincode}
                                    onChange={handleChange}
                                    pattern="[0-9]{6}"
                                    maxLength="6"
                                    required
                                />

                                <select
                                    name="addressType"
                                    value={form.addressType}
                                    onChange={handleChange}
                                >
                                    <option value="Home">Home</option>
                                    <option value="Work">Work</option>
                                    <option value="Other">Other</option>
                                </select>

                            </div>


                            <button
                                type="submit"
                                className="save-address-btn"
                            >
                                {editingId ? 'Update Address' : 'Save Address'}
                            </button>

                        </form>

                    </div>

                )}


                {/* SAVED ADDRESSES */}
                <div className="saved-addresses">

                    {addresses.length > 0 ? (

                        addresses.map(address => (

                            <div
                                className="address-card"
                                key={address._id}
                            >

                                <div className="address-card-top">

                                    <span className="address-type">
                                        <MapPin size={16} />
                                        {address.addressType}
                                    </span>

                                    {address.isDefault && (
                                        <span className="default-badge">
                                            <Star size={14} />
                                            Default
                                        </span>
                                    )}

                                </div>


                                <h3>{address.fullName}</h3>

                                <p>{address.addressLine}</p>

                                {address.landmark && (
                                    <p>Landmark: {address.landmark}</p>
                                )}

                                <p>
                                    {address.city}, {address.state} - {address.pincode}
                                </p>

                                <p>Phone: {address.phone}</p>

                                {address.alternatePhone && (
                                    <p>Alternate: {address.alternatePhone}</p>
                                )}


                                <div className="address-actions">

                                    <button
                                        onClick={() => handleEdit(address)}
                                    >
                                        <Pencil size={15} />
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(address._id)}
                                    >
                                        <Trash2 size={15} />
                                        Delete
                                    </button>

                                    {!address.isDefault && (
                                        <button
                                            onClick={() => handleDefault(address._id)}
                                        >
                                            <Star size={15} />
                                            Set Default
                                        </button>
                                    )}

                                </div>

                            </div>

                        ))

                    ) : (

                        !showForm && isAuthenticated && (

                            <div className="empty-address">

                                <MapPin size={45} />

                                <h2>No saved addresses</h2>

                                <p>Add an address for faster checkout.</p>

                                <button onClick={handleAdd}>
                                    Add Your First Address
                                </button>

                            </div>

                        )

                    )}

                </div>

            </div>

            <Footer />
        </>
    );

}

export default Addresses;