import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

import { useAuth } from '../context/authcontext';
import Navbar from '../components/navbar';
import Footer from '../components/footer';

import './login.css';

function Login() {

    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [verificationRequired, setVerificationRequired] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        setError('');
        setVerificationRequired(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setVerificationRequired(false);
        setLoading(true);

        try {

            await login(formData.email, formData.password);

            alert('Login successful! Welcome to Beautiva.');

            navigate('/');

        } catch (error) {

            const response = error.response?.data;

            setError(
                response?.message ||
                'Login failed. Please try again.'
            );

            if (response?.verificationRequired) {

                const email = response.email || formData.email;

                sessionStorage.setItem(
                    'pendingVerificationEmail',
                    email
                );

                setVerificationRequired(true);
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />

            <div className="login-container">

                <div className="login-box">

                    <div className="login-heading">
                        <h1>Welcome Back!</h1>
                        <p>Login to your Beautiva account</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="login-input">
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

                        <div className="login-input">
                            <label>Password</label>

                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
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

                            <div style={{
                                textAlign: 'right',
                                marginTop: '8px'
                            }}>
                                <Link
                                    to="/forgot-password"
                                    style={{
                                        color: '#e75480',
                                        fontSize: '14px',
                                        textDecoration: 'none',
                                        fontWeight: '500'
                                    }}
                                >
                                    Forgot Password?
                                </Link>
                            </div>
                        </div>

                        {error && (
                            <p className="login-error">{error}</p>
                        )}

                        {verificationRequired && (
                            <button
                                type="button"
                                className="login-btn"
                                style={{ marginBottom: '15px' }}
                                onClick={() => navigate('/verify-email')}
                            >
                                VERIFY YOUR EMAIL
                            </button>
                        )}

                        <button
                            type="submit"
                            className="login-btn"
                            disabled={loading}
                        >
                            {loading ? 'Logging in...' : 'LOGIN'}
                        </button>

                    </form>

                    <div className="login-register">
                        <p>
                            Don't have an account?
                            <Link to="/register"> Create Account</Link>
                        </p>
                    </div>

                </div>

            </div>

            <Footer />
        </>
    );
}

export default Login;