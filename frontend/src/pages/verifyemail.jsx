import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';

import { useAuth } from '../context/authcontext';
import Navbar from '../components/navbar';
import Footer from '../components/footer';

function VerifyEmail() {

    const navigate = useNavigate();

    const { verifyEmail, resendVerificationOTP } = useAuth();

    const [email] = useState(
        sessionStorage.getItem('pendingVerificationEmail') || ''
    );

    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const [countdown, setCountdown] = useState(0);

    // Resend OTP countdown
    useEffect(() => {

        if (countdown <= 0) return;

        const timer = setTimeout(() => {
            setCountdown(prev => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);

    }, [countdown]);


    // VERIFY EMAIL
    const handleVerify = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        if (!/^[0-9]{6}$/.test(otp)) {
            setError('Please enter a valid 6-digit OTP.');
            return;
        }

        setLoading(true);

        try {

            await verifyEmail(email, otp);

            sessionStorage.removeItem('pendingVerificationEmail');

            setSuccess('Email verified successfully!');

            setTimeout(() => {
                navigate('/login');
            }, 1500);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                'OTP verification failed.'
            );

        } finally {

            setLoading(false);

        }
    };


    // RESEND OTP
    const handleResend = async () => {

        setError('');
        setSuccess('');
        setResending(true);

        try {

            const response = await resendVerificationOTP(email);

            setSuccess(response.message || 'New OTP sent successfully.');

            setOtp('');
            setCountdown(30);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                'Unable to resend OTP.'
            );

        } finally {

            setResending(false);

        }
    };


    if (!email) {

        return (
            <>
                <Navbar />

                <div style={styles.container}>
                    <div style={styles.box}>

                        <MailCheck size={55} color="#e91e63" />

                        <h2 style={styles.heading}>
                            Email Verification
                        </h2>

                        <p>No pending verification was found.</p>

                        <Link to="/register" style={styles.link}>
                            Create an account
                        </Link>

                    </div>
                </div>

                <Footer />
            </>
        );
    }


    return (
        <>
            <Navbar />

            <div style={styles.container}>

                <div style={styles.box}>

                    <div style={styles.icon}>
                        <MailCheck size={55} />
                    </div>

                    <h1 style={styles.heading}>
                        Verify Your Email
                    </h1>

                    <p style={styles.description}>
                        We've sent a 6-digit verification code to:
                    </p>

                    <p style={styles.email}>
                        {email}
                    </p>


                    <form onSubmit={handleVerify}>

                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength="6"
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(e) => {
                                setOtp(
                                    e.target.value.replace(/\D/g, '').slice(0, 6)
                                );
                                setError('');
                            }}
                            style={styles.input}
                            required
                        />

                        <p style={styles.otpHint}>
                            Enter the verification code sent to your email.
                        </p>


                        {error && (
                            <p style={styles.error}>
                                {error}
                            </p>
                        )}

                        {success && (
                            <p style={styles.success}>
                                {success}
                            </p>
                        )}


                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            style={{
                                ...styles.button,
                                opacity: loading || otp.length !== 6 ? 0.6 : 1,
                                cursor: loading || otp.length !== 6
                                    ? 'not-allowed'
                                    : 'pointer'
                            }}
                        >
                            {loading ? 'Verifying...' : 'VERIFY EMAIL'}
                        </button>

                    </form>


                    <div style={styles.resend}>

                        <p>Didn't receive the OTP?</p>

                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={resending || countdown > 0}
                            style={{
                                ...styles.resendButton,
                                opacity: resending || countdown > 0 ? 0.5 : 1
                            }}
                        >
                            {resending
                                ? 'Sending...'
                                : countdown > 0
                                    ? `Resend OTP in ${countdown}s`
                                    : 'Resend OTP'
                            }
                        </button>

                    </div>


                    <p style={styles.login}>
                        Already verified?
                        <Link to="/login" style={styles.link}>
                            {' '}Login
                        </Link>
                    </p>

                </div>

            </div>

            <Footer />
        </>
    );
}


const styles = {

    container: {
        minHeight: '65vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px 20px',
        background: '#fff8fb'
    },

    box: {
        width: '100%',
        maxWidth: '430px',
        padding: '40px 30px',
        background: '#ffffff',
        borderRadius: '15px',
        boxShadow: '0 5px 25px rgba(0,0,0,0.08)',
        textAlign: 'center'
    },

    icon: {
        color: '#e91e63',
        marginBottom: '15px'
    },

    heading: {
        color: '#e91e63',
        marginBottom: '15px'
    },

    description: {
        color: '#666',
        lineHeight: '1.6'
    },

    email: {
        fontWeight: 'bold',
        color: '#333',
        marginBottom: '25px',
        wordBreak: 'break-word'
    },

    input: {
        width: '100%',
        padding: '14px',
        boxSizing: 'border-box',
        border: '1px solid #ddd',
        borderRadius: '8px',
        fontSize: '22px',
        letterSpacing: '10px',
        textAlign: 'center',
        outlineColor: '#e91e63',
        marginBottom: '8px'
    },

    otpHint: {
        fontSize: '12px',
        color: '#888',
        marginBottom: '15px'
    },

    button: {
        width: '100%',
        padding: '14px',
        background: '#e91e63',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontWeight: 'bold'
    },

    resend: {
        marginTop: '25px',
        color: '#666'
    },

    resendButton: {
        background: 'none',
        border: 'none',
        color: '#e91e63',
        fontWeight: 'bold',
        cursor: 'pointer'
    },

    error: {
        color: '#dc3545',
        fontSize: '14px',
        marginBottom: '15px'
    },

    success: {
        color: 'green',
        fontSize: '14px',
        marginBottom: '15px'
    },

    login: {
        marginTop: '25px',
        color: '#666'
    },

    link: {
        color: '#e91e63',
        textDecoration: 'none',
        fontWeight: 'bold'
    }

};

export default VerifyEmail;