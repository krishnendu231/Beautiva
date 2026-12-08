import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus } from 'lucide-react';

import Navbar from '../components/navbar';
import Footer from '../components/footer';
import { useCart } from '../context/cartcontext';
import { useAuth } from '../context/authcontext';

import './Cart.css';

function Cart() {
    const { isAuthenticated } = useAuth();

    const {
        cart,
        getCart,
        updateQuantity,
        removeFromCart
    } = useCart();

    // FETCH LOGGED-IN USER'S CART
    useEffect(() => {
        if (isAuthenticated) {
            getCart();
        }
    }, [isAuthenticated]);

    const items = cart?.items || [];

    // CALCULATE TOTAL AMOUNT
    const totalAmount = items.reduce((total, item) => {
        const product = item.product;

        if (!product) return total;

        const price = product.price || 0;
        const discount = product.discount || 0;
        const finalPrice = price - (price * discount / 100);

        return total + (finalPrice * item.quantity);
    }, 0);

    return (
        <>
            <Navbar />

            <div className="cart-page">
                <h1>My Shopping Bag</h1>

                {!isAuthenticated ? (
                    <div className="empty-cart">
                        <h2>Please login first</h2>
                        <Link to="/login">Login</Link>
                    </div>
                ) : items.length === 0 ? (
                    <div className="empty-cart">
                        <h2>Your bag is empty!</h2>
                        <p>Discover your favourite beauty products.</p>
                        <Link to="/products">Continue Shopping</Link>
                    </div>
                ) : (
                    <div className="cart-layout">

                        <div className="cart-items">
                            {items.map((item) => {
                                const product = item.product;

                                if (!product) return null;

                                const price = product.price || 0;
                                const discount = product.discount || 0;
                                const finalPrice = price - (price * discount / 100);

                                return (
                                    <div className="cart-item" key={product._id}>

                                        <img
                                            src={product.image || 'https://placehold.co/120x120'}
                                            alt={product.product_name}
                                        />

                                        <div className="cart-item-info">
                                            <h3>{product.product_name}</h3>
                                            <p>{product.brand}</p>
                                            <h4>₹{finalPrice.toFixed(2)}</h4>

                                            <div className="quantity-controls">

                                                <button
                                                    onClick={() => updateQuantity(
                                                        product._id,
                                                        item.quantity - 1
                                                    )}
                                                    disabled={item.quantity <= 1}
                                                >
                                                    <Minus size={15} />
                                                </button>

                                                <span>{item.quantity}</span>

                                                <button
                                                    onClick={() => updateQuantity(
                                                        product._id,
                                                        item.quantity + 1
                                                    )}
                                                >
                                                    <Plus size={15} />
                                                </button>

                                            </div>

                                            <button
                                                className="remove-cart-item"
                                                onClick={() => removeFromCart(product._id)}
                                            >
                                                <Trash2 size={15} />
                                                Remove
                                            </button>
                                        </div>

                                        <div className="item-total">
                                            ₹{(finalPrice * item.quantity).toFixed(2)}
                                        </div>

                                    </div>
                                );
                            })}
                        </div>

                        <div className="cart-summary">
                            <h2>Price Details</h2>

                            <div>
                                <span>Items ({items.length})</span>
                                <span>₹{totalAmount.toFixed(2)}</span>
                            </div>

                            <div>
                                <span>Delivery</span>
                                <span>Calculated at checkout</span>
                            </div>

                            <hr />

                            <div className="cart-total">
                                <strong>Total Amount</strong>
                                <strong>₹{totalAmount.toFixed(2)}</strong>
                            </div>

                            <Link to="/checkout" className="checkout-button">
                                Proceed to Checkout
                            </Link>
                        </div>

                    </div>
                )}
            </div>

            <Footer />
        </>
    );
}

export default Cart;