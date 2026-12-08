import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api/users';

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);


    // LOAD SAVED LOGIN INFORMATION
    useEffect(() => {

        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (savedToken && savedUser) {

            setToken(savedToken);
            setUser(JSON.parse(savedUser));

            axios.defaults.headers.common['Authorization'] =
                `Bearer ${savedToken}`;
        }

        setLoading(false);

    }, []);


    // SAVE AUTHENTICATION INFORMATION
    const saveAuthData = (data) => {

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        setToken(data.token);
        setUser(data.user);

        axios.defaults.headers.common['Authorization'] =
            `Bearer ${data.token}`;
    };


    // REGISTER
    const register = async (userData) => {

        const response = await axios.post(
            `${API_URL}/register`,
            userData
        );

        sessionStorage.setItem(
            'pendingVerificationEmail',
            response.data.email
        );

        return response.data;
    };


    // VERIFY EMAIL
    const verifyEmail = async (email, otp) => {

        const response = await axios.post(
            `${API_URL}/verify-email`,
            { email, otp }
        );

        sessionStorage.removeItem('pendingVerificationEmail');

        return response.data;
    };


    // RESEND EMAIL VERIFICATION OTP
    const resendVerificationOTP = async (email) => {

        const response = await axios.post(
            `${API_URL}/resend-otp`,
            { email }
        );

        return response.data;
    };


    // LOGIN
    const login = async (email, password) => {

        const response = await axios.post(
            `${API_URL}/login`,
            { email, password }
        );

        saveAuthData(response.data);

        return response.data;
    };


    // ================= PASSWORD RESET =================


    // FORGOT PASSWORD
    const forgotPassword = async (email) => {

        const response = await axios.post(
            `${API_URL}/forgot-password`,
            { email }
        );

        return response.data;
    };


    // VERIFY PASSWORD RESET OTP
    const verifyResetOTP = async (email, otp) => {

        const response = await axios.post(
            `${API_URL}/verify-reset-otp`,
            { email, otp }
        );

        return response.data;
    };


    // RESEND PASSWORD RESET OTP
    const resendResetOTP = async (email) => {

        const response = await axios.post(
            `${API_URL}/resend-reset-otp`,
            { email }
        );

        return response.data;
    };


    // RESET PASSWORD
    const resetPassword = async (
        email,
        newPassword,
        confirmPassword
    ) => {

        const response = await axios.post(
            `${API_URL}/reset-password`,
            {
                email,
                newPassword,
                confirmPassword
            }
        );

        return response.data;
    };


    // LOGOUT
    const logout = () => {

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        setUser(null);
        setToken(null);

        delete axios.defaults.headers.common['Authorization'];
    };


    return (

        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                isAuthenticated: !!token,

                // Authentication
                register,
                verifyEmail,
                resendVerificationOTP,
                login,
                logout,

                // Password reset
                forgotPassword,
                verifyResetOTP,
                resendResetOTP,
                resetPassword
            }}
        >

            {children}

        </AuthContext.Provider>

    );

};


export const useAuth = () => {
    return useContext(AuthContext);
};