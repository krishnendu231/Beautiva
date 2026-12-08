import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';

import Navbar from '../components/navbar';
import Footer from '../components/footer';

import { useWishlist } from '../context/wishlistcontext';
import { useCart } from '../context/cartcontext';
import { useAuth } from '../context/authcontext';

import './Wishlist.css';

function Wishlist() {

    const {
        wishlist,
        getWishlist,
        removeFromWishlist
    } = useWishlist();

    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();


    // FETCH WISHLIST
    useEffect(() => {
        if (isAuthenticated) {
            getWishlist();
        }
    }, [isAuthenticated]);


    // REMOVE PRODUCT
    const handleRemove = async (productId) => {

        const success = await removeFromWishlist(productId);

        if (success) {
            alert('Product removed from Wishlist!');
        } else {
            alert('Unable to remove product.');
        }
    };


    // ADD PRODUCT TO CART
    const handleAddToCart = async (productId) => {

        if (!isAuthenticated) {
            alert('Please login before adding products to your bag.');
            return;
        }

        const success = await addToCart(productId, 1);

        if (success) {
            alert('Product added to your shopping bag!');
        } else {
            alert('Unable to add product to bag.');
        }
    };


    return (
        <>
            <Navbar />

            <div className="wishlist-page">

                <div className="wishlist-heading">

                    <Heart size={28} color="#d63384" />

                    <h1>My Wishlist</h1>

                    <p>
                        Your favourite beauty products, all in one place.
                    </p>

                </div>


                {!isAuthenticated ? (

                    <div className="wishlist-empty">

                        <Heart size={55} color="#d63384" />

                        <h2>Please Login First</h2>

                        <p>
                            Login to view and manage your wishlist.
                        </p>

                        <Link to="/login">
                            Login Now
                        </Link>

                    </div>

                ) : wishlist.length === 0 ? (

                    <div className="wishlist-empty">

                        <Heart size={55} color="#d63384" />

                        <h2>Your Wishlist is Empty!</h2>

                        <p>
                            Save your favourite products to find them easily.
                        </p>

                        <Link to="/products">
                            Explore Products
                        </Link>

                    </div>

                ) : (

                    <div className="wishlist-grid">

                        {wishlist.map((product) => {

                            const discount = product.discount || 0;

                            const finalPrice =
                                product.price -
                                (product.price * discount) / 100;

                            return (

                                <div
                                    className="wishlist-card"
                                    key={product._id}
                                >

                                    <div className="wishlist-image">

                                        <img
                                            src={
                                                product.image ||
                                                'https://placehold.co/300x300?text=Beautiva'
                                            }
                                            alt={product.product_name}
                                        />

                                        <button
                                            className="wishlist-remove"
                                            onClick={() =>
                                                handleRemove(product._id)
                                            }
                                            aria-label="Remove from wishlist"
                                        >
                                            <Trash2 size={18} />
                                        </button>

                                    </div>


                                    <div className="wishlist-info">

                                        <p>{product.brand}</p>

                                        <h3>{product.product_name}</h3>

                                        <h4>
                                            ₹{finalPrice.toFixed(2)}
                                        </h4>


                                        <button
                                            className="wishlist-cart-button"
                                            onClick={() =>
                                                handleAddToCart(product._id)
                                            }
                                            disabled={product.stock <= 0}
                                        >
                                            <ShoppingBag size={17} />

                                            {product.stock <= 0
                                                ? 'Out of Stock'
                                                : 'Add to Bag'}
                                        </button>

                                    </div>

                                </div>

                            );

                        })}

                    </div>

                )}

            </div>

            <Footer />
        </>
    );
}

export default Wishlist;
