import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

function AdminRoute({ children }) {

    const { user, isAuthenticated, loading } = useAuth();

    if (loading) {
        return <h2>Checking permissions...</h2>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (user?.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default AdminRoute;