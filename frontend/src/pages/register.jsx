import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

import { useAuth } from '../context/authcontext';
import Navbar from '../components/navbar';
import Footer from '../components/footer';

import './register.css';

function Register() {

    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        confirmPassword: '',
        mobile: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must contain at least 6 characters');
            return;
        }

        if (!/^[0-9]{10}$/.test(formData.mobile)) {
            setError('Enter a valid 10-digit mobile number');
            return;
        }

        setLoading(true);

        try {
            const { confirmPassword, ...userData } = formData;

            await register(userData);

            navigate('/verify-email');

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />

            <div className="register-container">

                <div className="register-box">

                    <div className="register-heading">
                        <h1>Create Account</h1>
                        <p>Join Beautiva and discover your beauty</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="register-name-row">

                            <div className="register-input">
                                <label>First Name</label>
                                <input
                                    type="text"
                                    name="first_name"
                                    placeholder="First name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="register-input">
                                <label>Last Name</label>
                                <input
                                    type="text"
                                    name="last_name"
                                    placeholder="Last name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                        </div>

                        <div className="register-input">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="register-input">
                            <label>Mobile Number</label>
                            <input
                                type="tel"
                                name="mobile"
                                placeholder="Enter 10-digit mobile number"
                                value={formData.mobile}
                                onChange={handleChange}
                                maxLength="10"
                                required
                            />
                        </div>

                        <div className="register-input">
                            <label>Password</label>

                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    minLength="6"
                                    required
                                    style={{ paddingRight: '45px' }}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        color: '#777',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="register-input">
                            <label>Confirm Password</label>

                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    placeholder="Confirm your password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                    style={{ paddingRight: '45px' }}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        border: 'none',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        color: '#777',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p className="register-error">{error}</p>
                        )}

                        <button
                            type="submit"
                            className="register-btn"
                            disabled={loading}
                        >
                            {loading ? 'Sending OTP...' : 'CREATE ACCOUNT'}
                        </button>

                    </form>

                    <div className="register-login">
                        <p>
                            Already have an account?
                            <Link to="/login"> Login</Link>
                        </p>
                    </div>

                </div>

            </div>

            <Footer />
        </>
    );
}

export default Register;