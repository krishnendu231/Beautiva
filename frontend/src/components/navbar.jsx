import { useEffect, useState, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';

import {
    Search,
    UserRound,
    Heart,
    ShoppingBag,
    LogOut,
    Bell,
    LayoutDashboard,
    X
} from 'lucide-react';

import { useAuth } from '../context/authcontext';
import { useCart } from '../context/cartcontext';
import { useWishlist } from '../context/wishlistcontext';

import './Navbar.css';

function Navbar() {

    const navigate = useNavigate();
    const searchRef = useRef(null);

    // AUTH CONTEXT
    const { user, isAuthenticated, logout, token } = useAuth();

    // CART CONTEXT
    const { cart, getCart, setCart } = useCart();

    // WISHLIST CONTEXT
    const { wishlist, getWishlist, setWishlist } = useWishlist();

    // NOTIFICATION STATE
    const [unreadCount, setUnreadCount] = useState(0);

    // SEARCH STATES
    const [searchText, setSearchText] = useState('');
    const [allProducts, setAllProducts] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const NOTIFICATION_API = 'http://localhost:5000/api/notifications';
    const PRODUCT_API = 'http://localhost:5000/api/products';

    const isAdmin = user?.role === 'admin';

    // CALCULATE TOTAL BAG QUANTITY
    const cartCount = (cart?.items || []).reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    // CALCULATE WISHLIST COUNT
    const wishlistCount = Array.isArray(wishlist)
        ? wishlist.length
        : 0;


    // FETCH CART AND WISHLIST
    useEffect(() => {

        if (isAuthenticated && token) {

            getCart();
            getWishlist();

        } else {

            setCart({ items: [] });
            setWishlist([]);

        }

    }, [isAuthenticated, token]);


    // FETCH UNREAD NOTIFICATION COUNT
    const fetchUnreadCount = async () => {

        try {

            const authToken = token || localStorage.getItem('token');

            if (!authToken) {
                setUnreadCount(0);
                return;
            }

            const response = await axios.get(NOTIFICATION_API, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            setUnreadCount(response.data.unreadCount || 0);

        } catch (error) {

            console.error('Notification count error:', error);

        }

    };


    // NOTIFICATION COUNT UPDATE
    useEffect(() => {

        if (!isAuthenticated || !token) {
            setUnreadCount(0);
            return;
        }

        fetchUnreadCount();

        const handleNotificationsUpdated = () => {
            fetchUnreadCount();
        };

        window.addEventListener(
            'notificationsUpdated',
            handleNotificationsUpdated
        );

        const interval = setInterval(fetchUnreadCount, 30000);

        return () => {

            window.removeEventListener(
                'notificationsUpdated',
                handleNotificationsUpdated
            );

            clearInterval(interval);

        };

    }, [isAuthenticated, token]);


    // FETCH PRODUCTS FOR SEARCH
    useEffect(() => {

        const fetchProducts = async () => {

            try {

                const response = await axios.get(PRODUCT_API);

                const data = response.data;

                const productList = Array.isArray(data)
                    ? data
                    : data.products || data.data || [];

                setAllProducts(
                    productList.filter(
                        product => product.isActive !== false
                    )
                );

            } catch (error) {

                console.error('Search products error:', error);

            }

        };

        fetchProducts();

    }, []);


    // CLOSE SUGGESTIONS WHEN CLICKING OUTSIDE
    useEffect(() => {

        const handleOutsideClick = (event) => {

            if (
                searchRef.current &&
                !searchRef.current.contains(event.target)
            ) {
                setShowSuggestions(false);
            }

        };

        document.addEventListener('mousedown', handleOutsideClick);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };

    }, []);


    // LIVE SEARCH SUGGESTIONS
    useEffect(() => {

        const searchValue = searchText.trim().toLowerCase();

        if (searchValue.length < 2) {

            setSuggestions([]);
            setShowSuggestions(false);

            return;

        }

        const timer = setTimeout(() => {

            const matchingProducts = allProducts.filter(product => {

                const productName = product.product_name || '';
                const brandName = product.brand || '';

                return (
                    productName.toLowerCase().includes(searchValue) ||
                    brandName.toLowerCase().includes(searchValue)
                );

            });

            setSuggestions(matchingProducts.slice(0, 6));
            setShowSuggestions(true);

        }, 250);

        return () => clearTimeout(timer);

    }, [searchText, allProducts]);


    // SEARCH SUBMIT
    const handleSearch = (e) => {

        e.preventDefault();

        const searchValue = searchText.trim();

        if (!searchValue) return;

        setShowSuggestions(false);

        navigate(`/products?search=${encodeURIComponent(searchValue)}`);

    };


    // SELECT SEARCH SUGGESTION
    const handleSuggestionClick = (productId) => {

        setShowSuggestions(false);
        setSearchText('');

        navigate(`/products/${productId}`);

    };


    // CLEAR SEARCH
    const clearSearch = () => {

        setSearchText('');
        setSuggestions([]);
        setShowSuggestions(false);

    };


    // LOGOUT
    const handleLogout = () => {

        logout();

        setUnreadCount(0);
        setCart({ items: [] });
        setWishlist([]);

        navigate('/login');

    };


    return (

        <>

            {/* TOP BANNER */}
            <div className="top-banner">
                Your Beauty, Your Confidence.
            </div>


            <header className="navbar">

                <div className="navbar-top">

                    {/* WEBSITE LOGO */}
                    <Link to="/" className="logo">

                        <img
                            src="/beautiva-logo.png"
                            alt="Beautiva"
                            className="logo-image"
                        />

                    </Link>


                    {/* ADVANCED SEARCH */}
                    <div
                        className="navbar-search-container"
                        ref={searchRef}
                    >

                        <form
                            className="search-box"
                            onSubmit={handleSearch}
                        >

                            <input
                                type="text"
                                placeholder="Search products, brands..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                onFocus={() => {
                                    if (searchText.trim().length >= 2) {
                                        setShowSuggestions(true);
                                    }
                                }}
                            />

                            {searchText && (

                                <button
                                    type="button"
                                    className="clear-search-button"
                                    onClick={clearSearch}
                                    aria-label="Clear search"
                                >
                                    <X size={17} />
                                </button>

                            )}

                            <button
                                type="submit"
                                aria-label="Search products"
                            >
                                <Search size={20} />
                            </button>

                        </form>


                        {/* SEARCH SUGGESTIONS */}
                        {showSuggestions && searchText.trim().length >= 2 && (

                            <div className="search-suggestions">

                                {suggestions.length > 0 ? (

                                    suggestions.map(product => (

                                        <button
                                            type="button"
                                            className="search-suggestion-item"
                                            key={product._id}
                                            onClick={() => handleSuggestionClick(product._id)}
                                        >

                                            <div className="suggestion-image">

                                                <img
                                                    src={
                                                        product.image ||
                                                        'https://placehold.co/60x60?text=Beauty'
                                                    }
                                                    alt={product.product_name}
                                                />

                                            </div>

                                            <div className="suggestion-product-info">

                                                <span>
                                                    {product.product_name}
                                                </span>

                                                <small>
                                                    {product.brand || 'Beautiva'}
                                                </small>

                                                <strong>
                                                    ₹{product.price}
                                                </strong>

                                            </div>

                                        </button>

                                    ))

                                ) : (

                                    <p className="no-search-suggestions">
                                        No matching products found.
                                    </p>

                                )}

                                <button
                                    type="button"
                                    className="view-all-suggestions"
                                    onClick={handleSearch}
                                >
                                    View All Search Results →
                                </button>

                            </div>

                        )}

                    </div>


                    {/* NAVBAR ICONS */}
                    <div className="navbar-icons">


                        {/* LOGIN / ACCOUNT */}
                        {!isAuthenticated ? (

                            <Link to="/login" className="nav-icon">

                                <UserRound size={21} />

                                <span>Login</span>

                            </Link>

                        ) : (

                            <div className="user-account">

                                <span className="welcome-user">
                                    <UserRound size={20} />
                                    Hi, {user?.first_name}
                                </span>

                                <div className="account-dropdown">

                                    {isAdmin && (

                                        <Link to="/admin/dashboard">
                                            <LayoutDashboard size={16} />
                                            Admin Dashboard
                                        </Link>

                                    )}

                                    <Link to="/profile">
                                        My Profile
                                    </Link>

                                    <Link to="/my-orders">
                                        My Orders
                                    </Link>

                                    <Link to="/addresses">
                                        My Addresses
                                    </Link>

                                    <Link to="/notifications">
                                        Notifications
                                    </Link>

                                    <button onClick={handleLogout}>
                                        <LogOut size={16} />
                                        Logout
                                    </button>

                                </div>

                            </div>

                        )}


                        {/* WISHLIST WITH COUNT */}
                        <Link
                            to="/wishlist"
                            className="nav-icon badge-nav-icon"
                        >

                            <div className="nav-badge-wrapper">

                                <Heart size={21} />

                                {wishlistCount > 0 && (

                                    <span className="nav-count-badge">
                                        {wishlistCount > 99 ? '99+' : wishlistCount}
                                    </span>

                                )}

                            </div>

                            <span>Wishlist</span>

                        </Link>


                        {/* NOTIFICATIONS */}
                        {isAuthenticated && (

                            <Link
                                to="/notifications"
                                className="nav-icon notification-nav-icon"
                            >

                                <div className="notification-bell-wrapper">

                                    <Bell size={21} />

                                    {unreadCount > 0 && (

                                        <span className="notification-badge">
                                            {unreadCount > 99 ? '99+' : unreadCount}
                                        </span>

                                    )}

                                </div>

                                <span>Notifications</span>

                            </Link>

                        )}


                        {/* SHOPPING BAG WITH COUNT */}
                        <Link
                            to="/cart"
                            className="nav-icon badge-nav-icon"
                        >

                            <div className="nav-badge-wrapper">

                                <ShoppingBag size={21} />

                                {cartCount > 0 && (

                                    <span className="nav-count-badge">
                                        {cartCount > 99 ? '99+' : cartCount}
                                    </span>

                                )}

                            </div>

                            <span>Bag</span>

                        </Link>

                    </div>

                </div>


                {/* CATEGORY NAVIGATION */}
                <nav className="category-nav">

                    <NavLink to="/">Home</NavLink>

                    <NavLink to="/products">All Products</NavLink>

                    <NavLink to="/categories">Categories</NavLink>

                    <NavLink to="/brands">Brands</NavLink>

                    <NavLink to="/products?category=skincare">Skincare</NavLink>

                    <NavLink to="/products?category=makeup">Makeup</NavLink>

                    <NavLink to="/products?category=haircare">Haircare</NavLink>

                </nav>

            </header>

        </>

    );

}

export default Navbar;