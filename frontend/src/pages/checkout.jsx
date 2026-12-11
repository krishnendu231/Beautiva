import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Plus } from 'lucide-react';

import Navbar from '../components/navbar';
import Footer from '../components/footer';

import { useCart } from '../context/cartcontext';
import { useAuth } from '../context/authcontext';

import './Checkout.css';

function Checkout() {

    const navigate = useNavigate();

    const {
        isAuthenticated,
        token,
        loading: authLoading
    } = useAuth();

    const { cart, clearCart } = useCart();

    const API_URL = 'http://localhost:5000';

    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState('');
    const [addressLoading, setAddressLoading] = useState(true);

    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // COUPON STATES
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponLoading, setCouponLoading] = useState(false);
    const [couponMessage, setCouponMessage] = useState('');

    const items = cart?.items || [];

    // JWT AUTHORIZATION CONFIG
    const getAuthConfig = () => ({
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    // LOAD RAZORPAY CHECKOUT SCRIPT
    const loadRazorpayScript = () => {

        return new Promise((resolve) => {

            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement('script');

            script.src = 'https://checkout.razorpay.com/v1/checkout.js';

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);

        });

    };

    // FETCH SAVED ADDRESSES
    useEffect(() => {

        let isMounted = true;

        const fetchAddresses = async () => {

            if (authLoading) return;

            if (!isAuthenticated || !token) {

                if (isMounted) {
                    setAddressLoading(false);
                    setError('Please login first.');
                }

                return;
            }

            try {

                setAddressLoading(true);
                setError('');

                const response = await axios.get(
                    `${API_URL}/api/addresses/`,
                    getAuthConfig()
                );

                console.log('Address API Response:', response.data);

                // SUPPORT BOTH ARRAY AND OBJECT RESPONSES
                const savedAddresses = Array.isArray(response.data)
                    ? response.data
                    : response.data.addresses || [];

                if (!isMounted) return;

                setAddresses(savedAddresses);

                const defaultAddress = savedAddresses.find(
                    address => address.isDefault
                );

                if (defaultAddress) {

                    setSelectedAddress(defaultAddress._id);

                } else if (savedAddresses.length > 0) {

                    setSelectedAddress(savedAddresses[0]._id);

                } else {

                    setSelectedAddress('');

                }

            } catch (err) {

                console.error('Address loading error:', err);
                console.error('Server response:', err.response?.data);
                console.error('HTTP status:', err.response?.status);

                if (!isMounted) return;

                setAddresses([]);
                setSelectedAddress('');

                if (err.response) {

                    setError(
                        err.response.data?.message ||
                        `Address loading failed. Server returned status ${err.response.status}.`
                    );

                } else if (err.request) {

                    setError(
                        'Cannot connect to the server. Please make sure your backend is running.'
                    );

                } else {

                    setError(
                        err.message || 'Unable to load saved addresses.'
                    );

                }

            } finally {

                if (isMounted) {
                    setAddressLoading(false);
                }

            }

        };

        fetchAddresses();

        return () => {
            isMounted = false;
        };

    }, [isAuthenticated, token, authLoading]);

    // CALCULATE SUBTOTAL
    const totalAmount = items.reduce((total, item) => {

        const product = item.product;

        if (!product) return total;

        const price = product.price || 0;
        const discount = product.discount || 0;

        const finalPrice = price - (price * discount / 100);

        return total + (finalPrice * item.quantity);

    }, 0);

    // COUPON DISCOUNT
    const discountAmount = appliedCoupon
        ? Number(appliedCoupon.discount) || 0
        : 0;

    const finalAmount = Math.max(
        0,
        totalAmount - discountAmount
    );

    // APPLY COUPON
    const handleApplyCoupon = async () => {

        if (!couponCode.trim()) {
            setCouponMessage('Please enter a coupon code.');
            return;
        }

        if (totalAmount <= 0) {
            setCouponMessage('Your cart is empty.');
            return;
        }

        try {

            setCouponLoading(true);
            setCouponMessage('');
            setAppliedCoupon(null);

            const response = await axios.post(
                `${API_URL}/api/coupons/validate`,
                {
                    code: couponCode.trim(),
                    orderAmount: totalAmount
                }
            );

            setAppliedCoupon(response.data);
            setCouponMessage(response.data.message);

        } catch (err) {

            console.error('Coupon error:', err);

            setAppliedCoupon(null);

            setCouponMessage(
                err.response?.data?.message ||
                'Unable to apply coupon.'
            );

        } finally {

            setCouponLoading(false);

        }

    };

    // REMOVE COUPON
    const handleRemoveCoupon = () => {

        setAppliedCoupon(null);
        setCouponCode('');
        setCouponMessage('');

    };

    // GET SHIPPING ADDRESS
    const getShippingAddress = () => {

        const address = addresses.find(
            item => item._id === selectedAddress
        );

        if (!address) {
            throw new Error('Selected address not found.');
        }

        const shippingAddress = {
            fullName: address.fullName,
            phone: address.phone,
            address: address.addressLine,
            city: address.city,
            state: address.state,
            pincode: address.pincode
        };

        const missingFields = Object.entries(shippingAddress).filter(
            ([key, value]) =>
                typeof value !== 'string' || !value.trim()
        );

        if (missingFields.length > 0) {
            throw new Error(
                'Your saved address is incomplete. Please update your address.'
            );
        }

        return shippingAddress;

    };

    // GET COUPON CODE
    const getAppliedCouponCode = () => {

        return appliedCoupon
            ? appliedCoupon.couponCode
            : null;

    };

    // CLEAR CART AND REDIRECT AFTER SUCCESS
    const handleSuccessfulOrder = async () => {

        try {
            await clearCart();
        } catch (error) {
            console.error('Cart clearing error:', error);
        }

        alert('Your order has been placed successfully!');

        navigate('/my-orders');

    };

    // PLACE COD ORDER
    const handleCODOrder = async (
        shippingAddress,
        couponCodeValue
    ) => {

        const orderData = {
            paymentMethod: 'COD',
            couponCode: couponCodeValue,
            shippingAddress
        };

        const response = await axios.post(
            `${API_URL}/api/orders/place`,
            orderData,
            getAuthConfig()
        );

        console.log('COD Order Response:', response.data);

        await handleSuccessfulOrder();

    };

    // CREATE RAZORPAY PAYMENT
    const handleOnlinePayment = async (
        shippingAddress,
        couponCodeValue
    ) => {

        const scriptLoaded = await loadRazorpayScript();

        if (!scriptLoaded) {
            throw new Error(
                'Unable to load Razorpay. Please check your internet connection.'
            );
        }

        // CREATE PAYMENT ORDER IN BACKEND
        let paymentResponse;

        try {
            paymentResponse = await axios.post(
                `${API_URL}/api/orders/create-payment`,
                {
                    couponCode: couponCodeValue
                },
                getAuthConfig()
            );
        } catch (error) {
            // Log the actual backend response for debugging.
            console.error('Razorpay Order Creation Failed:', {
                status: error.response?.status,
                response: error.response?.data,
                message: error.message
            });

            const backendMessage =
                error.response?.data?.message ||
                error.response?.data?.error?.description ||
                error.response?.data?.description;

            throw new Error(
                backendMessage ||
                `Unable to create Razorpay order (HTTP ${error.response?.status || 'network error'}). Check the backend terminal for the Razorpay error.`
            );
        }

        const paymentData = paymentResponse.data;

        console.log('Razorpay Order Response:', paymentData);

        if (
            !paymentData?.success ||
            !paymentData?.razorpayOrderId ||
            !paymentData?.key ||
            !paymentData?.amount ||
            !paymentData?.currency
        ) {
            throw new Error(
                paymentData?.message ||
                'Backend returned incomplete Razorpay order details.'
            );
        }

        // RAZORPAY CHECKOUT OPTIONS
        const options = {

            key: paymentData.key,

            amount: paymentData.amount,

            currency: paymentData.currency,

            name: 'Beautiva',

            description: 'Beauty Products Purchase',

            order_id: paymentData.razorpayOrderId,

            image: 'https://res.cloudinary.com/kt3v7mhd/image/upload/v1796735668/beautiva-logo.png',

            handler: async function (razorpayResponse) {

                try {

                    // VERIFY PAYMENT ON BACKEND
                    const verifyResponse = await axios.post(
                        `${API_URL}/api/orders/verify-payment`,
                        {
                            razorpay_order_id:
                                razorpayResponse.razorpay_order_id,

                            razorpay_payment_id:
                                razorpayResponse.razorpay_payment_id,

                            razorpay_signature:
                                razorpayResponse.razorpay_signature,

                            shippingAddress,

                            couponCode: couponCodeValue
                        },
                        getAuthConfig()
                    );

                    console.log(
                        'Payment Verification:',
                        verifyResponse.data
                    );

                    if (!verifyResponse.data.success) {
                        throw new Error(
                            verifyResponse.data.message ||
                            'Payment verification failed.'
                        );
                    }

                    await handleSuccessfulOrder();

                } catch (err) {

                    console.error(
                        'Payment verification error:',
                        err.response?.data || err
                    );

                    alert(
                        err.response?.data?.message ||
                        err.message ||
                        'Payment verification failed. Please contact support.'
                    );

                    setLoading(false);

                }

            },

            prefill: {},

            notes: {
                brand: 'Beautiva'
            },

            theme: {
                color: '#C98F91'
            },

            modal: {

                ondismiss: function () {
                    setLoading(false);
                }

            }

        };

        // OPEN RAZORPAY CHECKOUT
        const razorpayInstance = new window.Razorpay(options);

        // HANDLE PAYMENT FAILURE
        razorpayInstance.on('payment.failed', function (response) {

            console.error(
                'Razorpay Payment Failed:',
                response.error
            );

            alert(
                response.error?.description ||
                'Payment failed. Please try again.'
            );

            setLoading(false);

        });

        razorpayInstance.open();

    };

    // MAIN PLACE ORDER FUNCTION
    const handlePlaceOrder = async (e) => {

        e.preventDefault();

        if (!isAuthenticated || !token) {
            alert('Please login before placing your order.');
            navigate('/login');
            return;
        }

        if (items.length === 0) {
            alert('Your cart is empty.');
            return;
        }

        if (!selectedAddress) {
            alert('Please select a delivery address.');
            return;
        }

        try {

            setLoading(true);

            const shippingAddress = getShippingAddress();

            const couponCodeValue = getAppliedCouponCode();

            console.log('Payment Method:', paymentMethod);
            console.log('Shipping Address:', shippingAddress);
            console.log('Coupon Code:', couponCodeValue);

            if (paymentMethod === 'COD') {

                await handleCODOrder(
                    shippingAddress,
                    couponCodeValue
                );

            } else if (paymentMethod === 'ONLINE') {

                await handleOnlinePayment(
                    shippingAddress,
                    couponCodeValue
                );

            }

        } catch (err) {

            console.error('Checkout Error:', err);
            console.error('Backend Error Details:', err.response?.data);
            console.error('HTTP Status:', err.response?.status);

            alert(
                err.response?.data?.message ||
                err.response?.data?.error?.description ||
                err.message ||
                'Unable to place order. Please try again.'
            );

            setLoading(false);

        }

    };

    return (
        <>
            <Navbar />

            <div className="checkout-page">

                <h1>Checkout</h1>

                <div className="checkout-container">

                    <form
                        className="checkout-form"
                        onSubmit={handlePlaceOrder}
                    >

                        {/* SAVED ADDRESSES */}
                        <div className="checkout-address-section">

                            <h2>
                                <MapPin size={21} />
                                Delivery Address
                            </h2>

                            {error && (
                                <p className="address-error">
                                    {error}
                                </p>
                            )}

                            {addressLoading ? (

                                <p>Loading saved addresses...</p>

                            ) : addresses.length > 0 ? (

                                <div className="checkout-address-list">

                                    {addresses.map(address => (

                                        <label
                                            key={address._id}
                                            className={
                                                selectedAddress === address._id
                                                    ? 'checkout-address-card selected'
                                                    : 'checkout-address-card'
                                            }
                                        >

                                            <input
                                                type="radio"
                                                name="deliveryAddress"
                                                value={address._id}
                                                checked={
                                                    selectedAddress === address._id
                                                }
                                                onChange={() =>
                                                    setSelectedAddress(address._id)
                                                }
                                            />

                                            <div>

                                                <strong>{address.fullName}</strong>

                                                <p>{address.addressLine}</p>

                                                {address.landmark && (
                                                    <p>
                                                        Landmark: {address.landmark}
                                                    </p>
                                                )}

                                                <p>
                                                    {address.city}, {address.state}
                                                    {' - '}
                                                    {address.pincode}
                                                </p>

                                                <p>Phone: {address.phone}</p>

                                                <span>{address.addressType}</span>

                                                {address.isDefault && (
                                                    <span className="checkout-default">
                                                        Default Address
                                                    </span>
                                                )}

                                            </div>

                                        </label>

                                    ))}

                                </div>

                            ) : (

                                !error && (
                                    <p>
                                        You haven't saved any delivery addresses yet.
                                    </p>
                                )

                            )}

                            <button
                                type="button"
                                className="checkout-add-address"
                                onClick={() => navigate('/addresses')}
                            >
                                <Plus size={17} />
                                Add New Address
                            </button>

                        </div>

                        {/* PAYMENT METHOD */}
                        <h2>Payment Method</h2>

                        <label className="payment-option">

                            <input
                                type="radio"
                                name="paymentMethod"
                                value="COD"
                                checked={paymentMethod === 'COD'}
                                onChange={(e) =>
                                    setPaymentMethod(e.target.value)
                                }
                            />

                            Cash on Delivery

                        </label>

                        <label className="payment-option">

                            <input
                                type="radio"
                                name="paymentMethod"
                                value="ONLINE"
                                checked={paymentMethod === 'ONLINE'}
                                onChange={(e) =>
                                    setPaymentMethod(e.target.value)
                                }
                            />

                            Pay Online (Razorpay)

                        </label>

                        {/* PLACE ORDER */}
                        <button
                            type="submit"
                            className="place-order-button"
                            disabled={
                                loading ||
                                items.length === 0 ||
                                addressLoading ||
                                !selectedAddress
                            }
                        >

                            {loading
                                ? paymentMethod === 'ONLINE'
                                    ? 'Processing Payment...'
                                    : 'Placing Order...'
                                : paymentMethod === 'ONLINE'
                                    ? 'Pay Now'
                                    : 'Place Order'
                            }

                        </button>

                    </form>

                    {/* ORDER SUMMARY */}
                    <div className="checkout-summary">

                        <h2>Order Summary</h2>

                        {/* COUPON SECTION */}
                        <div className="coupon-section">

                            <h3>Apply Coupon</h3>

                            <div className="coupon-input-group">

                                <input
                                    type="text"
                                    placeholder="Enter coupon code"
                                    value={couponCode}
                                    onChange={(e) => {

                                        setCouponCode(
                                            e.target.value.toUpperCase()
                                        );

                                        setAppliedCoupon(null);
                                        setCouponMessage('');

                                    }}
                                    disabled={!!appliedCoupon || couponLoading}
                                />

                                {appliedCoupon ? (

                                    <button
                                        type="button"
                                        onClick={handleRemoveCoupon}
                                        className="remove-coupon-button"
                                    >
                                        Remove
                                    </button>

                                ) : (

                                    <button
                                        type="button"
                                        onClick={handleApplyCoupon}
                                        disabled={couponLoading}
                                        className="apply-coupon-button"
                                    >
                                        {couponLoading ? 'Applying...' : 'Apply'}
                                    </button>

                                )}

                            </div>

                            {couponMessage && (
                                <p
                                    className={
                                        appliedCoupon
                                            ? 'coupon-success'
                                            : 'coupon-error'
                                    }
                                >
                                    {couponMessage}
                                </p>
                            )}

                        </div>

                        {/* CART ITEMS */}
                        {items.map((item) => (

                            <div
                                className="checkout-item"
                                key={item.product?._id}
                            >

                                <span>
                                    {item.product?.product_name}
                                    {' '}× {item.quantity}
                                </span>

                                <span>
                                    ₹{(
                                        (item.product?.price || 0) *
                                        (1 - (item.product?.discount || 0) / 100) *
                                        item.quantity
                                    ).toFixed(2)}
                                </span>

                            </div>

                        ))}

                        <hr />

                        {/* PRICE DETAILS */}
                        <div className="checkout-price-row">

                            <span>Subtotal</span>

                            <span>₹{totalAmount.toFixed(2)}</span>

                        </div>

                        {appliedCoupon && (

                            <div className="checkout-price-row discount-row">

                                <span>Coupon Discount</span>

                                <span>
                                    - ₹{discountAmount.toFixed(2)}
                                </span>

                            </div>

                        )}

                        <div className="checkout-total">

                            <strong>Final Amount</strong>

                            <strong>₹{finalAmount.toFixed(2)}</strong>

                        </div>

                    </div>

                </div>

            </div>

            <Footer />
        </>
    );

}

export default Checkout;