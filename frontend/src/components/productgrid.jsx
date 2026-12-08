import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

import ProductCard from './productcard';
import './ProductGrid.css';

function ProductGrid() {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // FETCH PRODUCTS FROM DATABASE
    useEffect(() => {

        const fetchProducts = async () => {

            try {

                const response = await axios.get(
                    'http://localhost:5000/api/products'
                );

                const data = response.data;

                const productList = Array.isArray(data)
                    ? data
                    : data.products || data.data || [];

                // SHOW ONLY ACTIVE PRODUCTS
                const activeProducts = productList.filter(
                    product => product.isActive !== false
                );

                // SHOW LATEST PRODUCTS FIRST
                const latestProducts = [...activeProducts]
                    .reverse()
                    .slice(0, 8);

                setProducts(latestProducts);

            } catch (err) {

                console.error('Trending products error:', err);

                setError('Unable to load trending products.');

            } finally {

                setLoading(false);

            }

        };

        fetchProducts();

    }, []);

    return (

        <section className="trending-section">

            <div className="section-heading">

                <p>HANDPICKED FOR YOU</p>

                <h2>Trending Products</h2>

                <span>
                    Discover products everyone is loving.
                </span>

            </div>

            {loading ? (

                <p className="products-message">
                    Loading trending products...
                </p>

            ) : error ? (

                <p className="products-message error-message">
                    {error}
                </p>

            ) : products.length > 0 ? (

                <div className="product-grid">

                   {products.slice(0, 4).map((product) => (
                <ProductCard key={product._id} product={product} />
                ))}

                </div>

            ) : (

                <p className="products-message">
                    No products available currently.
                </p>

            )}

            <div className="view-all">

                <Link to="/products">
                    View All Products →
                </Link>

            </div>

        </section>

    );

}

export default ProductGrid;