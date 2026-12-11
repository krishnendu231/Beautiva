import { Routes, Route } from 'react-router-dom';

import Chatbot from './components/chatbot';

// PUBLIC PAGES
import Home from './pages/home';
import Products from './pages/product';
import ProductDetails from './pages/productdetails';
import Login from './pages/login';
import Register from './pages/register';
import Brands from './pages/brands';
import BrandDetails from './pages/branddetails';
import VerifyEmail from './pages/verifyemail';
import ForgotPassword from './pages/forgotpassword';
import About from './pages/about';
import Categories from './pages/categories';

// CUSTOMER PAGES
import Cart from './pages/cart';
import Checkout from './pages/checkout';
import MyOrders from './pages/myorders';
import Wishlist from './pages/wishlist';
import Profile from './pages/profile';
import Addresses from './pages/address';
import OrderDetails from './pages/orderdetails';
import Notification from './pages/notification';
import Returns from './pages/returns';

// ADMIN PAGES
import AdminDashboard from './pages/admindashboard';
import AdminProducts from './pages/adminproducts';
import AdminOrders from './pages/adminorders';
import AdminCustomers from './pages/admincustomers';
import AdminCoupons from './pages/admincoupons';
import AdminReviews from './pages/adminreviews';
import AdminReturns from './pages/adminreturns';
import AdminBanners from './pages/adminbanners';
import AdminBrands from './pages/adminbrands';
import AdminCategories from './pages/admincategories';
import AdminInventory from './pages/admininventory';

// ROUTE PROTECTION
import ProtectedRoute from './components/protectedroute';
import AdminRoute from './components/adminroute';

function NotFound() {
    return <h1>404 - Page Not Found</h1>;
}

function App() {

    return (
        <>

            <Routes>

                {/* ================= PUBLIC PAGES ================= */}

                <Route path="/" element={<Home />} />

                <Route path="/products" element={<Products />} />

                <Route
                    path="/products/:id"
                    element={<ProductDetails />}
                />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/brands" element={<Brands />} />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/brands/:id"
                    element={<BrandDetails />}
                />

                <Route path="/verify-email" element={<VerifyEmail />} />

                <Route path="/about" element={<About />} />

                <Route path="/categories" element={<Categories />} />


                {/* ================= CUSTOMER PROTECTED PAGES ================= */}

                <Route
                    path="/cart"
                    element={
                        <ProtectedRoute>
                            <Cart />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/checkout"
                    element={
                        <ProtectedRoute>
                            <Checkout />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-orders"
                    element={
                        <ProtectedRoute>
                            <MyOrders />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/order-details/:orderId"
                    element={
                        <ProtectedRoute>
                            <OrderDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/wishlist"
                    element={
                        <ProtectedRoute>
                            <Wishlist />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/addresses"
                    element={
                        <ProtectedRoute>
                            <Addresses />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/notifications"
                    element={
                        <ProtectedRoute>
                            <Notification />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/returns"
                    element={
                        <ProtectedRoute>
                            <Returns />
                        </ProtectedRoute>
                    }
                />


                {/* ================= ADMIN PROTECTED PAGES ================= */}

                <Route
                    path="/admin/dashboard"
                    element={
                        <AdminRoute>
                            <AdminDashboard />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/products"
                    element={
                        <AdminRoute>
                            <AdminProducts />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/orders"
                    element={
                        <AdminRoute>
                            <AdminOrders />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/customers"
                    element={
                        <AdminRoute>
                            <AdminCustomers />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/coupons"
                    element={
                        <AdminRoute>
                            <AdminCoupons />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/reviews"
                    element={
                        <AdminRoute>
                            <AdminReviews />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/returns"
                    element={
                        <AdminRoute>
                            <AdminReturns />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/banners"
                    element={
                        <AdminRoute>
                            <AdminBanners />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/brands"
                    element={
                        <AdminRoute>
                            <AdminBrands />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/categories"
                    element={
                        <AdminRoute>
                            <AdminCategories />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/inventory"
                    element={
                        <AdminRoute>
                            <AdminInventory />
                        </AdminRoute>
                    }
                />


                {/* ================= 404 PAGE ================= */}

                <Route path="*" element={<NotFound />} />

            </Routes>


            {/* ================= GLOBAL BEAUTIVA CHATBOT ================= */}

            <Chatbot />

        </>
    );
}

export default App;