import { useEffect, useState } from 'react';
import API from '../api/axios';

import {
    Bell,
    Check,
    CheckCheck,
    Trash2,
    Package,
    Truck,
    Gift,
    Info,
    CreditCard,
    Loader
} from 'lucide-react';

import Navbar from '../components/navbar';
import Footer from '../components/footer';

import './notification.css';

function Notification() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // GET ALL NOTIFICATIONS
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get('/notifications/');

            setNotifications(response.data.notifications || []);
            setUnreadCount(response.data.unreadCount || 0);

        } catch (error) {
            console.error(
                'Fetch notifications error:',
                error.response?.data || error.message
            );

            setError('Unable to load notifications. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    // GET NOTIFICATION ICON
    const getNotificationIcon = (type) => {
        switch (type) {
            case 'Order':
                return <Package />;

            case 'Shipping':
                return <Truck />;

            case 'Payment':
                return <CreditCard />;

            case 'Promotion':
                return <Gift />;

            default:
                return <Info />;
        }
    };

    // MARK SINGLE NOTIFICATION AS READ
    const markAsRead = async (notificationId) => {
        try {
            await API.put(
                `/notifications/${notificationId}/read`,
                {}
            );

            setNotifications(prev =>
                prev.map(notification =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            setUnreadCount(prev => Math.max(0, prev - 1));

            window.dispatchEvent(new Event('notificationsUpdated'));

        } catch (error) {
            console.error(
                'Mark as read error:',
                error.response?.data || error.message
            );
        }
    };

    // MARK ALL AS READ
    const markAllAsRead = async () => {
        try {
            await API.put('/notifications/read-all', {});

            setNotifications(prev =>
                prev.map(notification => ({
                    ...notification,
                    isRead: true
                }))
            );

            setUnreadCount(0);

            window.dispatchEvent(new Event('notificationsUpdated'));

        } catch (error) {
            console.error(
                'Mark all as read error:',
                error.response?.data || error.message
            );
        }
    };

    // DELETE SINGLE NOTIFICATION
    const deleteNotification = async (notificationId) => {
        try {
            await API.delete(`/notifications/${notificationId}`);

            const deletedNotification = notifications.find(
                notification => notification._id === notificationId
            );

            setNotifications(prev =>
                prev.filter(notification => notification._id !== notificationId)
            );

            if (deletedNotification && !deletedNotification.isRead) {
                setUnreadCount(prev => Math.max(0, prev - 1));
                window.dispatchEvent(new Event('notificationsUpdated'));
            }

        } catch (error) {
            console.error(
                'Delete notification error:',
                error.response?.data || error.message
            );
        }
    };

    // CLEAR ALL NOTIFICATIONS
    const clearNotifications = async () => {
        if (!window.confirm('Are you sure you want to delete all notifications?')) {
            return;
        }

        try {
            await API.delete('/notifications/');

            setNotifications([]);
            setUnreadCount(0);

            window.dispatchEvent(new Event('notificationsUpdated'));

        } catch (error) {
            console.error(
                'Clear notifications error:',
                error.response?.data || error.message
            );
        }
    };

    return (
        <>
            <Navbar />

            <div className="notification-page">

                <div className="notification-header">
                    <div>
                        <h1>Notifications</h1>
                        <p>Stay updated with your Beautiva activity.</p>
                    </div>

                    <div className="notification-header-actions">

                        {unreadCount > 0 && (
                            <button onClick={markAllAsRead}>
                                <CheckCheck size={17} />
                                Mark all as read
                            </button>
                        )}

                        {notifications.length > 0 && (
                            <button
                                className="clear-notifications-btn"
                                onClick={clearNotifications}
                            >
                                <Trash2 size={17} />
                                Clear all
                            </button>
                        )}

                    </div>
                </div>

                <div className="notification-summary">
                    <div>
                        <Bell size={22} />
                        <span>
                            {notifications.length} Total Notifications
                        </span>
                    </div>

                    <span className="unread-count">
                        {unreadCount} Unread
                    </span>
                </div>

                {loading ? (
                    <div className="notification-loading">
                        <Loader
                            className="notification-spinner"
                            size={30}
                        />
                        <p>Loading notifications...</p>
                    </div>

                ) : error ? (
                    <div className="notification-empty">
                        <Info size={40} />
                        <h3>Something went wrong</h3>
                        <p>{error}</p>

                        <button onClick={fetchNotifications}>
                            Try Again
                        </button>
                    </div>

                ) : notifications.length === 0 ? (
                    <div className="notification-empty">
                        <Bell size={45} />
                        <h3>No notifications yet</h3>
                        <p>
                            We'll notify you when something important happens.
                        </p>
                    </div>

                ) : (
                    <div className="notification-list">

                        {notifications.map(notification => (
                            <div
                                className={`notification-card ${
                                    !notification.isRead ? 'unread' : ''
                                }`}
                                key={notification._id}
                            >

                                <div
                                    className={`notification-icon ${
                                        notification.type?.toLowerCase()
                                    }`}
                                >
                                    {getNotificationIcon(notification.type)}
                                </div>

                                <div className="notification-content">

                                    <div className="notification-title-row">
                                        <h3>{notification.title}</h3>

                                        {!notification.isRead && (
                                            <span className="new-label">
                                                NEW
                                            </span>
                                        )}
                                    </div>

                                    <p>{notification.message}</p>

                                    <span className="notification-date">
                                        {new Date(
                                            notification.createdAt
                                        ).toLocaleString('en-IN', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </span>

                                </div>

                                <div className="notification-actions">

                                    {!notification.isRead && (
                                        <button
                                            title="Mark as read"
                                            onClick={() =>
                                                markAsRead(notification._id)
                                            }
                                        >
                                            <Check size={18} />
                                        </button>
                                    )}

                                    <button
                                        title="Delete notification"
                                        onClick={() =>
                                            deleteNotification(notification._id)
                                        }
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                </div>

                            </div>
                        ))}

                    </div>
                )}

            </div>

            <Footer />
        </>
    );
}

export default Notification;