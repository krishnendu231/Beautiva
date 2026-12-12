import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import {
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

import './home.css';

import Navbar from '../components/navbar';
import DynamicBanner from '../components/dynamicbanner';
import CategoryCard from '../components/Categorycard';
import ProductGrid from '../components/ProductGrid';
import BrandCard from '../components/brandcard';
import Footer from '../components/footer';

function Home() {

    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);

    const [loadingCategories, setLoadingCategories] = useState(true);
    const [loadingBrands, setLoadingBrands] = useState(true);

    const brandSliderRef = useRef(null);

    // SHOW LIMITED ITEMS ON HOMEPAGE
    const displayedCategories = categories.slice(0, 4);
    const displayedBrands = brands.slice(0, 4);

    // PROMOTIONAL CAMPAIGNS
    const campaigns = [
        {
            title: 'Skincare Essentials',
            subtitle: 'Your journey to naturally glowing skin',
            image: '/campaign-images/skincare-banner.jpg',
            button: 'Explore Skincare',
            link: '/products?category=skincare'
        },
        {
            title: 'Makeup Must-Haves',
            subtitle: 'Discover your everyday beauty favourites',
            image: '/campaign-images/makeup-banner.jpeg',
            button: 'Shop Makeup',
            link: '/products?category=makeup'
        },
        {
            title: 'Haircare Rituals',
            subtitle: 'Give your hair the care it deserves',
            image: '/campaign-images/haircare-banner.jpeg',
            button: 'Explore Haircare',
            link: '/products?category=haircare'
        }
    ];

    // ==========================================
    // FETCH CATEGORIES WITH ADMIN-UPLOADED IMAGES
    // ==========================================

    const fetchCategories = async () => {

        try {

            const response = await axios.get(
                'http://localhost:5000/api/categories'
            );

            // Read categories directly from backend
            const categoryList = Array.isArray(response.data)
                ? response.data
                : response.data.data ||
                  response.data.categories ||
                  [];

            // Keep only active categories
            const activeCategories = categoryList.filter(
                category => category.isActive !== false
            );

            // DO NOT FETCH PRODUCT IMAGES HERE
            // Use only images uploaded from Admin Dashboard

            setCategories(activeCategories);

        } catch (error) {

            console.error('Category Fetch Error:', error);

        } finally {

            setLoadingCategories(false);

        }

    };


    // ==========================================
    // FETCH BRANDS
    // ==========================================

    const fetchBrands = async () => {

        try {

            const response = await axios.get(
                'http://localhost:5000/api/brands'
            );

            const brandList = response.data.brands || [];

            setBrands(
                brandList.filter(brand => brand.isActive !== false)
            );

        } catch (error) {

            console.error('Brand Fetch Error:', error);

        } finally {

            setLoadingBrands(false);

        }

    };


    // ==========================================
    // SCROLL BRAND CAROUSEL
    // ==========================================

    const scrollBrands = (direction) => {

        if (!brandSliderRef.current) return;

        brandSliderRef.current.scrollBy({

            left: direction === 'left' ? -400 : 400,

            behavior: 'smooth'

        });

    };


    // ==========================================
    // FETCH DATA
    // ==========================================

    useEffect(() => {

        fetchCategories();
        fetchBrands();

    }, []);


    return (

        <>

            <Navbar />

            {/* HERO BANNER */}

            <DynamicBanner />


            {/* PROMOTIONAL CAMPAIGNS */}

            <section className="home-campaign-section">

                <div className="campaign-heading">

                    <span>BEAUTY, YOUR WAY</span>

                    <h2>Discover Your Beauty Ritual</h2>

                    <p>
                        Everything you need to look and feel beautiful.
                    </p>

                </div>

                <div className="campaign-grid">

                    {campaigns.map((campaign, index) => (

                        <Link
                            to={campaign.link}
                            className="campaign-card"
                            key={index}
                        >

                            <img
                                src={campaign.image}
                                alt={campaign.title}
                                loading="lazy"
                            />

                            <div className="campaign-overlay">

                                <div className="campaign-content">

                                    <h3>{campaign.title}</h3>

                                    <p>{campaign.subtitle}</p>

                                    <span className="campaign-button">
                                        {campaign.button} →
                                    </span>

                                </div>

                            </div>

                        </Link>

                    ))}

                </div>

            </section>


            {/* SHOP BY CATEGORY */}

            <section className="home-category-section">

                <div className="section-heading">

                    <span className="section-eyebrow">
                        FIND YOUR FAVOURITES
                    </span>

                    <h2>Shop By Category</h2>

                    <p>
                        Explore your favourite beauty essentials.
                    </p>

                </div>

                {loadingCategories ? (

                    <p className="home-loading-message">
                        Loading categories...
                    </p>

                ) : displayedCategories.length > 0 ? (

                    <>

                        <div className="category-grid">

                            {displayedCategories.map(category => (

                                <CategoryCard

                                    key={category._id}

                                    name={category.category_name}

                                    image={category.image}

                                    images={category.images || []}

                                    link={`/products?category=${encodeURIComponent(
                                        category.category_name
                                    )}`}

                                />

                            ))}

                        </div>


                        {categories.length > 4 && (

                            <div className="category-view-all-wrapper">

                                <Link
                                    to="/categories"
                                    className="category-view-all-btn"
                                >
                                    View All Categories →
                                </Link>

                            </div>

                        )}

                    </>

                ) : (

                    <p className="home-loading-message">
                        No categories available currently.
                    </p>

                )}

            </section>


            {/* TRENDING PRODUCTS */}

            <ProductGrid />


            {/* POPULAR BEAUTY BRANDS */}

            <section className="home-brand-section">

                <div className="brand-section-header">

                    <div className="brand-heading">

                        <span className="section-eyebrow">
                            THE BEAUTY EDIT
                        </span>

                        <h2>Explore Our Top Brands</h2>

                        <p>
                            Discover the brands behind your beauty favourites.
                        </p>

                    </div>

                    <Link
                        to="/brands"
                        className="all-brands-link"
                    >
                        Explore All Brands →
                    </Link>

                </div>


                {loadingBrands ? (

                    <p className="brand-message">
                        Loading brands...
                    </p>

                ) : displayedBrands.length > 0 ? (

                    <div className="brand-carousel-container">

                        <button
                            className="brand-slider-arrow brand-prev"
                            onClick={() => scrollBrands('left')}
                            aria-label="Previous brands"
                        >
                            <ChevronLeft size={23} />
                        </button>


                        <div
                            className="brand-grid"
                            ref={brandSliderRef}
                        >

                            {displayedBrands.map(brand => (

                                <BrandCard
                                    key={brand._id}
                                    brand={brand}
                                />

                            ))}

                        </div>


                        <button
                            className="brand-slider-arrow brand-next"
                            onClick={() => scrollBrands('right')}
                            aria-label="Next brands"
                        >
                            <ChevronRight size={23} />
                        </button>

                    </div>

                ) : (

                    <p className="brand-message">
                        No brands available currently.
                    </p>

                )}

            </section>


            {/* FOOTER */}

            <Footer />

        </>

    );

}

export default Home;