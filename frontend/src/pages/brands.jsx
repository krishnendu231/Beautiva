import { useEffect, useState } from 'react';
import API from '../api/axios';
import { Search } from 'lucide-react';

import Navbar from '../components/navbar';
import Footer from '../components/footer';
import BrandCard from '../components/brandcard';

import './brands.css';

const API_URL = '/brands';

function Brands() {
    const [brands, setBrands] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchBrands();
    }, []);

    const fetchBrands = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get(API_URL);

            const brandData = response.data.brands || [];

            setBrands(
                brandData.filter(brand => brand.isActive !== false)
            );

        } catch (err) {
            console.error(
                'Error fetching brands:',
                err.response?.data || err.message
            );

            setError('Unable to load brands. Please try again.');

        } finally {
            setLoading(false);
        }
    };

    const filteredBrands = brands.filter(brand =>
        brand.brand_name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <Navbar />

            <div className="brands-page">

                <div className="brands-header">
                    <span className="brands-subtitle">
                        BEAUTY STARTS HERE
                    </span>

                    <h1>Explore Beauty Brands</h1>

                    <p>
                        Discover your favourite beauty brands
                        and find products you love.
                    </p>

                    <div className="brands-search">
                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Search your favourite brand..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <section className="brands-content">

                    <div className="brands-section-heading">
                        <h2>All Brands</h2>
                        <span>{filteredBrands.length} Brands</span>
                    </div>

                    {loading ? (
                        <p className="brands-message">
                            Loading brands...
                        </p>
                    ) : error ? (
                        <p className="brands-message brands-error">
                            {error}
                        </p>
                    ) : filteredBrands.length === 0 ? (
                        <p className="brands-message">
                            {search
                                ? 'No brands found. Try another search.'
                                : 'No brands available currently.'}
                        </p>
                    ) : (
                        <div className="brand-grid">
                            {filteredBrands.map(brand => (
                                <BrandCard
                                    key={brand._id}
                                    brand={brand}
                                />
                            ))}
                        </div>
                    )}

                </section>

            </div>

            <Footer />
        </>
    );
}

export default Brands;