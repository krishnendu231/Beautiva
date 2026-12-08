import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

import { useAuth } from '../context/authcontext';

import './forgotpassword.css';

function ForgotPassword() {

    const {
        forgotPassword,
        verifyResetOTP,
        resendResetOTP,
        resetPassword
    } = useAuth();

    const navigate = useNavigate();

    const [step, setStep] = useState(1);

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);


    // STEP 1: SEND OTP
    const handleSendOTP = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');

        try {
            setLoading(true);

            const response = await forgotPassword(email);

            setMessage(response.message);
            setStep(2);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to send OTP. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };


    // STEP 2: VERIFY OTP
    const handleVerifyOTP = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');

        try {
            setLoading(true);

            const response = await verifyResetOTP(email, otp);

            setMessage(response.message);
            setStep(3);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Invalid OTP. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };


    // RESEND OTP
    const handleResendOTP = async () => {

        setError('');
        setMessage('');

        try {
            setLoading(true);

            const response = await resendResetOTP(email);

            setMessage(response.message);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to resend OTP.'
            );
        } finally {
            setLoading(false);
        }
    };


    // STEP 3: RESET PASSWORD
    const handleResetPassword = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');

        if (newPassword.length < 6) {
            setError('Password must contain at least 6 characters.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {
            setLoading(true);

            const response = await resetPassword(
                email,
                newPassword,
                confirmPassword
            );

            alert(response.message);

            navigate('/login');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to reset password.'
            );
        } finally {
            setLoading(false);
        }
    };


    return (

        <div className="forgot-page">

            <div className="forgot-card">

                <div className="forgot-logo">
                    Beautiva
                </div>

                <h2>Reset Your Password</h2>

                <p className="forgot-subtitle">
                    {step === 1 && 'Enter your registered email address.'}
                    {step === 2 && 'Enter the OTP sent to your email.'}
                    {step === 3 && 'Create your new password.'}
                </p>


                <div className="forgot-steps">

                    <span className={step >= 1 ? 'active' : ''}>1</span>
                    <div></div>
                    <span className={step >= 2 ? 'active' : ''}>2</span>
                    <div></div>
                    <span className={step >= 3 ? 'active' : ''}>3</span>

                </div>


                {message && (
                    <div className="forgot-success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="forgot-error">
                        {error}
                    </div>
                )}


                {/* STEP 1 */}

                {step === 1 && (

                    <form onSubmit={handleSendOTP}>

                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your registered email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? 'Sending OTP...' : 'Send OTP'}
                        </button>

                    </form>

                )}


                {/* STEP 2 */}

                {step === 2 && (

                    <form onSubmit={handleVerifyOTP}>

                        <label>Verification OTP</label>

                        <input
                            type="text"
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            maxLength="6"
                            pattern="[0-9]{6}"
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify OTP'}
                        </button>

                        <button
                            type="button"
                            className="resend-button"
                            onClick={handleResendOTP}
                            disabled={loading}
                        >
                            Resend OTP
                        </button>

                    </form>

                )}


                {/* STEP 3 */}

                {step === 3 && (

                    <form onSubmit={handleResetPassword}>

                        <label>New Password</label>

                        <div style={{ position: 'relative' }}>

                            <input
                                type={showNewPassword ? 'text' : 'password'}
                                placeholder="Enter new password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                minLength="6"
                                required
                                style={{ paddingRight: '45px' }}
                            />

                            <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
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
                                {showNewPassword ? (
                                    <EyeOff size={19} />
                                ) : (
                                    <Eye size={19} />
                                )}
                            </button>

                        </div>


                        <label>Confirm Password</label>

                        <div style={{ position: 'relative' }}>

                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                minLength="6"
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

                        <button type="submit" disabled={loading}>
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>

                    </form>

                )}


                <div className="forgot-footer">
                    <Link to="/login">
                        Back to Login
                    </Link>
                </div>

            </div>

        </div>

    );

}

export default ForgotPassword;