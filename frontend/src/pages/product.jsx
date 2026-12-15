import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Star } from 'lucide-react';

import API from '../api/axios';

import Navbar from '../components/navbar';
import Footer from '../components/footer';
import ProductCard from '../components/productcard';

import './product.css';

function Products() {

    const [searchParams, setSearchParams] = useSearchParams();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [productRatings, setProductRatings] = useState({});

    const [search, setSearch] = useState(
        searchParams.get('search') || ''
    );

    const [selectedCategory, setSelectedCategory] = useState(
        searchParams.get('category') || 'All'
    );

    const [selectedBrand, setSelectedBrand] = useState(
        searchParams.get('brand') || 'All'
    );

    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [minRating, setMinRating] = useState('0');
    const [minDiscount, setMinDiscount] = useState('0');

    const [sort, setSort] = useState('default');

    const [loading, setLoading] = useState(true);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [loadingRatings, setLoadingRatings] = useState(false);
    const [error, setError] = useState('');

    // SYNC FILTERS WITH URL
    useEffect(() => {

        setSearch(searchParams.get('search') || '');
        setSelectedCategory(searchParams.get('category') || 'All');
        setSelectedBrand(searchParams.get('brand') || 'All');

    }, [searchParams]);

    // FETCH PRODUCTS
    useEffect(() => {

        const fetchProducts = async () => {

            try {

                setLoading(true);
                setError('');

                const response = await API.get('/products');

                const data = response.data;

                const productList = Array.isArray(data)
                    ? data
                    : data.products || data.data || [];

                setProducts(
                    productList.filter(product => product.isActive !== false)
                );

            } catch (err) {

                console.error('Product fetching error:', err);

                setError(
                    'Unable to load products. Please check your backend server.'
                );

            } finally {

                setLoading(false);

            }

        };

        fetchProducts();

    }, []);

    // FETCH CATEGORIES
    useEffect(() => {

        const fetchCategories = async () => {

            try {

                const response = await API.get('/categories');

                const data = response.data;

                const categoryList = Array.isArray(data)
                    ? data
                    : data.data || data.categories || [];

                setCategories(
                    categoryList.filter(category => category.isActive !== false)
                );

            } catch (err) {

                console.error('Category fetching error:', err);

            } finally {

                setLoadingCategories(false);

            }

        };

        fetchCategories();

    }, []);

    // FETCH ACTUAL PRODUCT RATINGS
    useEffect(() => {

        if (products.length === 0) return;

        let cancelled = false;

        const fetchProductRatings = async () => {

            try {

                setLoadingRatings(true);

                const ratingResults = await Promise.all(
                    products.map(async (product) => {

                        try {

                            const response = await API.get(
                                `/reviews/product/${product._id}`
                            );

                            return {
                                productId: product._id,
                                averageRating: Number(
                                    response.data.averageRating || 0
                                ),
                                totalReviews: Number(
                                    response.data.totalReviews || 0
                                )
                            };

                        } catch (err) {

                            console.error(
                                `Rating fetch failed for ${product.product_name}:`,
                                err
                            );

                            return {
                                productId: product._id,
                                averageRating: 0,
                                totalReviews: 0
                            };

                        }

                    })
                );

                if (!cancelled) {

                    const ratingMap = {};

                    ratingResults.forEach(item => {

                        ratingMap[item.productId] = {
                            averageRating: item.averageRating,
                            totalReviews: item.totalReviews
                        };

                    });

                    setProductRatings(ratingMap);

                }

            } finally {

                if (!cancelled) {
                    setLoadingRatings(false);
                }

            }

        };

        fetchProductRatings();

        return () => {
            cancelled = true;
        };

    }, [products]);

    // UPDATE CATEGORY AND URL
    const handleCategoryChange = (category) => {

        setSelectedCategory(category);

        const updatedParams = new URLSearchParams(searchParams);

        if (category === 'All') {
            updatedParams.delete('category');
        } else {
            updatedParams.set('category', category);
        }

        setSearchParams(updatedParams);

    };

    // UPDATE BRAND AND URL
    const handleBrandChange = (brand) => {

        setSelectedBrand(brand);

        const updatedParams = new URLSearchParams(searchParams);

        if (brand === 'All') {
            updatedParams.delete('brand');
        } else {
            updatedParams.set('brand', brand);
        }

        setSearchParams(updatedParams);

    };

    // GET UNIQUE BRANDS
    const brands = [
        'All',
        ...new Set(
            products.map(product => product.brand).filter(Boolean)
        )
    ];

    // FILTER PRODUCTS
    const filteredProducts = products.filter(product => {

        const searchValue = search.toLowerCase().trim();

        // SEARCH FILTER
        const matchesSearch =
            product.product_name?.toLowerCase().includes(searchValue) ||
            product.brand?.toLowerCase().includes(searchValue);

        // CATEGORY FILTER
        const categoryName =
            typeof product.category === 'object'
                ? product.category?.category_name
                : product.category;

        const matchesCategory =
            selectedCategory === 'All' ||
            categoryName?.toLowerCase() === selectedCategory.toLowerCase();

        // BRAND FILTER
        const matchesBrand =
            selectedBrand === 'All' ||
            product.brand?.toLowerCase() === selectedBrand.toLowerCase();

        // DISCOUNTED PRICE
        const discountedPrice = product.discount
            ? product.price - (product.price * product.discount / 100)
            : product.price;

        // MINIMUM PRICE
        const matchesMinPrice =
            minPrice === '' ||
            discountedPrice >= Number(minPrice);

        // MAXIMUM PRICE
        const matchesMaxPrice =
            maxPrice === '' ||
            discountedPrice <= Number(maxPrice);

        // RATING FILTER
        const averageRating =
            productRatings[product._id]?.averageRating || 0;

        const matchesRating =
            minRating === '0' ||
            averageRating >= Number(minRating);

        // DISCOUNT FILTER
        const matchesDiscount =
            Number(product.discount || 0) >= Number(minDiscount);

        return (
            matchesSearch &&
            matchesCategory &&
            matchesBrand &&
            matchesMinPrice &&
            matchesMaxPrice &&
            matchesRating &&
            matchesDiscount
        );

    });

    // SORT PRODUCTS
    const sortedProducts = [...filteredProducts];

    if (sort === 'low-high') {

        sortedProducts.sort((a, b) => {

            const priceA = a.price - (a.price * (a.discount || 0) / 100);
            const priceB = b.price - (b.price * (b.discount || 0) / 100);

            return priceA - priceB;

        });

    } else if (sort === 'high-low') {

        sortedProducts.sort((a, b) => {

            const priceA = a.price - (a.price * (a.discount || 0) / 100);
            const priceB = b.price - (b.price * (b.discount || 0) / 100);

            return priceB - priceA;

        });

    } else if (sort === 'discount') {

        sortedProducts.sort(
            (a, b) => (b.discount || 0) - (a.discount || 0)
        );

    } else if (sort === 'rating') {

        sortedProducts.sort(
            (a, b) =>
                (productRatings[b._id]?.averageRating || 0) -
                (productRatings[a._id]?.averageRating || 0)
        );

    }

    // CLEAR ALL FILTERS
    const clearFilters = () => {

        setSearch('');
        setSelectedCategory('All');
        setSelectedBrand('All');

        setMinPrice('');
        setMaxPrice('');
        setMinRating('0');
        setMinDiscount('0');

        setSort('default');

        setSearchParams({});

    };

    return (

        <>
            <Navbar />

            <div className="products-page">

                <div className="products-heading">

                    <p>DISCOVER YOUR FAVOURITES</p>

                    <h1>
                        {selectedBrand !== 'All'
                            ? `${selectedBrand} Collection`
                            : 'Beauty Collection'}
                    </h1>

                    <span>
                        Explore our collection of beauty and skincare products.
                    </span>

                </div>

                {/* SEARCH */}
                <div className="products-search">

                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search products or brands..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                </div>

                <div className="products-layout">

                    {/* FILTER SIDEBAR */}
                    <aside className="filter-sidebar">

                        <h3>
                            <SlidersHorizontal size={18} />
                            Filters
                        </h3>

                        {/* CATEGORY FILTER */}
                        <div className="filter-group">

                            <h4>Categories</h4>

                            <button
                                className={selectedCategory === 'All'
                                    ? 'filter-option active'
                                    : 'filter-option'}
                                onClick={() => handleCategoryChange('All')}
                            >
                                All Categories
                            </button>

                            {loadingCategories ? (

                                <p>Loading categories...</p>

                            ) : (

                                categories.map(category => (

                                    <button
                                        key={category._id}
                                        className={
                                            selectedCategory.toLowerCase() ===
                                            category.category_name.toLowerCase()
                                                ? 'filter-option active'
                                                : 'filter-option'
                                        }
                                        onClick={() =>
                                            handleCategoryChange(category.category_name)
                                        }
                                    >
                                        {category.category_name}
                                    </button>

                                ))

                            )}

                        </div>

                        {/* BRAND FILTER */}
                        <div className="filter-group">

                            <h4>Brands</h4>

                            {brands.map(brand => (

                                <button
                                    key={brand}
                                    className={selectedBrand === brand
                                        ? 'filter-option active'
                                        : 'filter-option'}
                                    onClick={() => handleBrandChange(brand)}
                                >
                                    {brand}
                                </button>

                            ))}

                        </div>

                        {/* PRICE FILTER */}
                        <div className="filter-group">

                            <h4>Price Range (₹)</h4>

                            <input
                                type="number"
                                placeholder="Minimum Price"
                                min="0"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                            />

                            <input
                                type="number"
                                placeholder="Maximum Price"
                                min="0"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                            />

                        </div>

                        {/* RATING FILTER */}
                        <div className="filter-group">

                            <h4>
                                <Star size={15} fill="#f5a623" color="#f5a623" />
                                Customer Rating
                            </h4>

                            <select
                                value={minRating}
                                onChange={(e) => setMinRating(e.target.value)}
                            >
                                <option value="0">All Ratings</option>
                                <option value="4">4★ & Above</option>
                                <option value="3">3★ & Above</option>
                                <option value="2">2★ & Above</option>
                                <option value="1">1★ & Above</option>
                            </select>

                            {loadingRatings && (
                                <small>Loading customer ratings...</small>
                            )}

                        </div>

                        {/* DISCOUNT FILTER */}
                        <div className="filter-group">

                            <h4>Minimum Discount</h4>

                            <select
                                value={minDiscount}
                                onChange={(e) => setMinDiscount(e.target.value)}
                            >
                                <option value="0">All Discounts</option>
                                <option value="10">10% or more</option>
                                <option value="20">20% or more</option>
                                <option value="30">30% or more</option>
                                <option value="40">40% or more</option>
                                <option value="50">50% or more</option>
                            </select>

                        </div>

                        {/* CLEAR FILTERS */}
                        <button
                            className="clear-filter"
                            onClick={clearFilters}
                        >
                            Clear All Filters
                        </button>

                    </aside>

                    {/* PRODUCT AREA */}
                    <main className="products-main">

                        <div className="products-toolbar">

                            <p>
                                Showing {sortedProducts.length} products
                            </p>

                            <select
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                            >
                                <option value="default">
                                    Sort: Recommended
                                </option>

                                <option value="low-high">
                                    Price: Low to High
                                </option>

                                <option value="high-low">
                                    Price: High to Low
                                </option>

                                <option value="discount">
                                    Highest Discount
                                </option>

                                <option value="rating">
                                    Highest Rated
                                </option>

                            </select>

                        </div>

                        {loading ? (

                            <p className="products-message">
                                Loading products...
                            </p>

                        ) : error ? (

                            <p className="products-message error-message">
                                {error}
                            </p>

                        ) : sortedProducts.length > 0 ? (

                            <div className="products-grid">

                                {sortedProducts.map(product => (

                                    <ProductCard
                                        key={product._id}
                                        product={product}
                                    />

                                ))}

                            </div>

                        ) : (

                            <div className="products-message">

                                <h3>No products found!</h3>

                                <p>
                                    Try changing your search or filters.
                                </p>

                                <button
                                    className="clear-filter"
                                    onClick={clearFilters}
                                >
                                    Clear Filters
                                </button>

                            </div>

                        )}

                    </main>

                </div>

            </div>

            <Footer />
        </>

    );

}

export default Products;