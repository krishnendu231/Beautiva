import { Link } from 'react-router-dom';

import {
    Mail,
    Phone,
    MapPin,
    Instagram,
    Facebook,
    Youtube
} from 'lucide-react';

import './Footer.css';

function Footer() {

    return (
        <footer className="footer">

            <div className="footer-container">

                {/* BRAND INFORMATION */}
                <div className="footer-column footer-about">

                   <Link to="/" className="footer-logo">
                    <img
                        src="/beautiva-logo.png"
                        alt="Beautiva"
                        className="footer-logo-image"
                    />
                </Link>

                    <p>
                        Discover your beauty with Beautiva.
                        Explore skincare, makeup, haircare
                        and your favourite beauty brands.
                    </p>

                    <div className="social-icons">
                        <a href="#instagram" aria-label="Instagram">
                            <Instagram />
                        </a>

                        <a href="#facebook" aria-label="Facebook">
                            <Facebook />
                        </a>

                        <a href="#youtube" aria-label="YouTube">
                            <Youtube />
                        </a>
                    </div>

                </div>

                {/* QUICK LINKS */}
                <div className="footer-column">

                    <h3>Quick Links</h3>

                    <Link to="/">Home</Link>
                    <Link to="/products">All Products</Link>
                    <Link to="/categories">Categories</Link>
                    <Link to="/brands">Brands</Link>
                    <Link to="/wishlist">Wishlist</Link>
                    <Link to="/about">About Us</Link>

                </div>

                {/* CUSTOMER SERVICE */}
                <div className="footer-column">

                    <h3>Customer Service</h3>

                    <Link to="/profile">My Account</Link>
                    <Link to="/cart">Shopping Bag</Link>
                    <Link to="/my-orders">My Orders</Link>
                    <Link to="/profile">My Profile</Link>

                </div>

                {/* CONTACT */}
                <div className="footer-column">

                    <h3>Contact Us</h3>

                    <p>
                        <Mail size={17} />
                        support@beautiva.com
                    </p>

                    <p>
                        <Phone size={17} />
                        +91 9876543210
                    </p>

                    <p>
                        <MapPin size={17} />
                        Kolkata, West Bengal, India
                    </p>

                </div>

            </div>

            <div className="footer-bottom">

                <p>
                    © {new Date().getFullYear()} Beautiva.
                    All Rights Reserved.
                </p>

                <p>Designed with love for beauty.</p>

            </div>

        </footer>
    );
}

export default Footer;