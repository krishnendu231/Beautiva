import { Heart, ShoppingBag, Star } from 'lucide-react';
import './productcard.css';
import { Link } from 'react-router-dom';

import { useWishlist } from '../context/wishlistcontext';
import { useCart } from '../context/cartcontext';
import { useAuth } from '../context/authcontext';

function ProductCard({ product }) {

    const discountedPrice = product.discount
        ? product.price - (product.price * product.discount / 100)
        : product.price;

    const { addToWishlist } = useWishlist();
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();

    const productLink = `/products/${product._id}`;

    const handleWishlist = async () => {

        if (!isAuthenticated) {
            alert('Please login before adding products to your wishlist.');
            return;
        }

        const success = await addToWishlist(product._id);

        alert(
            success
                ? 'Product added to Wishlist!'
                : 'Unable to add product to Wishlist.'
        );

    };

    const handleAddToCart = async () => {

        if (!isAuthenticated) {
            alert('Please login before adding products to your bag.');
            return;
        }

        const success = await addToCart(product._id, 1);

        alert(
            success
                ? 'Product added to your bag!'
                : 'Unable to add product. Please try again.'
        );

    };

    return (

        <div className="product-card">

            {/* PRODUCT IMAGE */}

            <div className="product-image">

                <Link to={productLink}>

                    <img
                        src={product.image}
                        alt={product.product_name}
                        loading="lazy"
                        onError={(e) => {
                            e.target.src =
                                'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500';
                        }}
                    />

                </Link>

                {product.discount > 0 && (

                    <span className="discount-badge">
                        {product.discount}% OFF
                    </span>

                )}

                <button
                    className="wishlist-btn"
                    onClick={handleWishlist}
                    aria-label="Add to wishlist"
                >
                    <Heart size={19} />
                </button>

                {product.stock <= 0 && (

                    <div className="out-of-stock-overlay">
                        Out of Stock
                    </div>

                )}

            </div>

            {/* PRODUCT INFORMATION */}

            <div className="product-info">

                <p className="product-brand">
                    {product.brand}
                </p>

                <Link
                    to={productLink}
                    className="product-name-link"
                >
                    <h3>{product.product_name}</h3>
                </Link>

                <div className="product-pricing">

                    <span className="current-price">
                        ₹{discountedPrice.toFixed(0)}
                    </span>

                    {product.discount > 0 && (

                        <span className="original-price">
                            ₹{product.price}
                        </span>

                    )}

                    {product.discount > 0 && (

                        <span className="saving-text">
                            Save {product.discount}%
                        </span>

                    )}

                </div>

                <button
                    className="add-cart-btn"
                    onClick={handleAddToCart}
                    disabled={product.stock <= 0}
                >

                    <ShoppingBag size={17} />

                    {product.stock <= 0
                        ? 'Out of Stock'
                        : 'Add to Bag'}

                </button>

                <Link
                    to={productLink}
                    className="view-details-link"
                >
                    View Details
                </Link>

            </div>

        </div>

    );

}

export default ProductCard;