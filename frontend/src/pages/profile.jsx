import { useEffect, useState } from 'react';

import API from '../api/axios';

import Navbar from '../components/navbar';
import Footer from '../components/footer';

import './profile.css';

function Profile() {

    const userId = localStorage.getItem('userId');

    const [profile, setProfile] = useState({
        first_name: '',
        last_name: '',
        email: '',
        mobile: ''
    });

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');


    // FETCH USER PROFILE
    useEffect(() => {

        const fetchProfile = async () => {

            if (!userId) {
                setError('Please login first.');
                setLoading(false);
                return;
            }

            try {

                const response = await API.get(
                    `/users/${userId}`
                );

                const user = response.data.user || response.data;

                setProfile({
                    first_name: user.first_name || '',
                    last_name: user.last_name || '',
                    email: user.email || '',
                    mobile: user.mobile || ''
                });

            } catch (err) {

                console.error('Profile loading error:', err);

                setError(
                    err.response?.data?.message ||
                    'Unable to load your profile.'
                );

            } finally {

                setLoading(false);

            }

        };

        fetchProfile();

    }, [userId]);


    // HANDLE INPUT
    const handleChange = (e) => {

        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });

    };


    // UPDATE PROFILE
    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage('');
        setError('');

        try {

            await API.put(
                `/users/${userId}`,
                profile
            );

            setMessage('Profile updated successfully!');

        } catch (err) {

            console.error('Profile update error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to update profile.'
            );

        }

    };


    if (loading) {
        return <p className="profile-message">Loading profile...</p>;
    }


    return (
        <>
            <Navbar />

            <div className="profile-page">

                <div className="profile-container">

                    <div className="profile-heading">
                        <h1>My Profile</h1>
                        <p>Manage your Beautiva account information.</p>
                    </div>

                    {error && (
                        <p className="profile-error">{error}</p>
                    )}

                    {message && (
                        <p className="profile-success">{message}</p>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="profile-form-group">
                            <label>First Name</label>
                            <input
                                type="text"
                                name="first_name"
                                value={profile.first_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label>Last Name</label>
                            <input
                                type="text"
                                name="last_name"
                                value={profile.last_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={profile.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label>Mobile Number</label>
                            <input
                                type="tel"
                                name="mobile"
                                value={profile.mobile}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" className="profile-save-btn">
                            Save Changes
                        </button>

                    </form>

                </div>

            </div>

            <Footer />
        </>
    );

}

export default Profile;