import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

function ProtectedRoute({ children }) {

    const { isAuthenticated, loading } = useAuth();

    // Wait until authentication data is loaded
    if (loading) {
        return <p>Loading...</p>;
    }

    // Redirect if user is not logged in
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;