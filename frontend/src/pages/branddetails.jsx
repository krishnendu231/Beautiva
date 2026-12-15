import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api/axios';

import Navbar from '../components/navbar';
import Footer from '../components/footer';
import ProductCard from '../components/productcard';

import './branddetails.css';

const BRAND_API = '/brands';
const PRODUCT_API = '/products';

function BrandDetails() {
    const { id } = useParams();

    const [brand, setBrand] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchBrandDetails();
    }, [id]);

    const fetchBrandDetails = async () => {
        try {
            setLoading(true);
            setError('');

            const [brandResponse, productResponse] = await Promise.all([
                API.get(BRAND_API),
                API.get(PRODUCT_API)
            ]);

            const allBrands = brandResponse.data.brands || [];

            const selectedBrand = allBrands.find(
                item => item._id === id && item.isActive !== false
            );

            if (!selectedBrand) {
                setBrand(null);
                setProducts([]);
                setError('Brand not found.');
                return;
            }

            setBrand(selectedBrand);

            const productData = Array.isArray(productResponse.data)
                ? productResponse.data
                : productResponse.data.products ||
                  productResponse.data.data ||
                  [];

            const brandProducts = productData.filter(product =>
                product.isActive !== false &&
                product.brand?.toLowerCase() ===
                selectedBrand.brand_name.toLowerCase()
            );

            setProducts(brandProducts);

        } catch (err) {
            console.error(
                'Error loading brand details:',
                err.response?.data || err.message
            );

            setError('Unable to load brand details. Please try again.');

        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />

            <div className="brand-details-page">

                {loading ? (
                    <p className="brand-details-message">
                        Loading brand...
                    </p>
                ) : error ? (
                    <p className="brand-details-message brand-details-error">
                        {error}
                    </p>
                ) : (
                    <>
                        <section className="brand-details-header">

                            <div className="brand-details-logo">
                                {brand.logo ? (
                                    <img
                                        src={brand.logo}
                                        alt={brand.brand_name}
                                    />
                                ) : (
                                    <h2>{brand.brand_name}</h2>
                                )}
                            </div>

                            <div className="brand-details-info">
                                <span>EXPLORE THE COLLECTION</span>

                                <h1>{brand.brand_name}</h1>

                                <p>
                                    {brand.description ||
                                        `Discover beauty products from ${brand.brand_name}.`}
                                </p>

                                <div className="brand-product-count">
                                    {products.length} Products Available
                                </div>
                            </div>

                        </section>

                        <section className="brand-products-section">

                            <div className="brand-products-heading">
                                <div>
                                    <span>OUR COLLECTION</span>
                                    <h2>{brand.brand_name} Products</h2>
                                </div>
                            </div>

                            {products.length === 0 ? (
                                <p className="brand-details-message">
                                    No products are available for this brand yet.
                                </p>
                            ) : (
                                <div className="brand-products-grid">
                                    {products.map(product => (
                                        <ProductCard
                                            key={product._id}
                                            product={product}
                                        />
                                    ))}
                                </div>
                            )}

                        </section>
                    </>
                )}

            </div>

            <Footer />
        </>
    );
}

export default BrandDetails;