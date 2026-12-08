
const User = require('../models/user');

const adminMiddleware = async (req, res, next) => {
    try {
        console.log('\n========== ADMIN CHECK ==========');

        console.log('JWT Payload:', req.user);

        if (!req.user || !req.user.id) {
            console.log('ERROR: User ID missing from JWT');
            return res.status(401).json({
                message: 'Authentication required.'
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            console.log('ERROR: User not found in database');

            return res.status(404).json({
                message: 'User not found.'
            });
        }

        console.log('MongoDB User ID:', user._id);
        console.log('MongoDB Email:', user.email);
        console.log('MongoDB Role:', user.role);

        const userRole = String(user.role || '')
            .trim()
            .toLowerCase();

        if (userRole !== 'admin') {
            console.log('ACCESS DENIED: User is not an admin');

            return res.status(403).json({
                message: 'Access denied. Admin privileges required.',
                currentRole: userRole
            });
        }

        console.log('SUCCESS: Admin access granted');
        console.log('=================================\n');

        req.admin = user;
        next();

    } catch (error) {
        console.error('Admin middleware error:', error);

        return res.status(500).json({
            message: 'Server error while checking admin permissions.'
        });
    }
};

module.exports = adminMiddleware;