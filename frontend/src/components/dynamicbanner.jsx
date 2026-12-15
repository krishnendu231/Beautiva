import { useEffect, useState } from 'react';
import API from '../api/axios';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import Hero from './hero';
import './dynamicbanner.css';

const API_URL = '/banners/active';

function DynamicBanner() {

    const [banners, setBanners] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    // FETCH ACTIVE BANNERS
    const fetchBanners = async () => {
        try {
            const response = await API.get(API_URL);

            const bannerData =
                response.data.banners ||
                response.data.data ||
                [];

            setBanners(Array.isArray(bannerData) ? bannerData : []);

        } catch (error) {
            console.error('Banner fetching error:', error.response?.data || error.message);
            setBanners([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBanners();
    }, []);

    // AUTOMATIC SLIDER
    useEffect(() => {
        if (banners.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((previousIndex) =>
                (previousIndex + 1) % banners.length
            );
        }, 5000);

        return () => clearInterval(interval);

    }, [banners]);

    // PREVIOUS BANNER
    const previousBanner = () => {
        setCurrentIndex((previousIndex) =>
            previousIndex === 0
                ? banners.length - 1
                : previousIndex - 1
        );
    };

    // NEXT BANNER
    const nextBanner = () => {
        setCurrentIndex((previousIndex) =>
            (previousIndex + 1) % banners.length
        );
    };

    // LOADING
    if (loading) {
        return (
            <div className="dynamic-banner-loading">
                Loading Beautiva...
            </div>
        );
    }

    // FALLBACK HERO
    if (banners.length === 0) {
        return <Hero />;
    }

    const banner = banners[currentIndex];

    const bannerButton = banner.buttonLink || '/products';

    return (
        <section className="dynamic-banner-section">

            <div
                className="dynamic-banner"
                key={banner._id || currentIndex}
            >

                {/* BANNER IMAGE */}
                <img
                    className="dynamic-banner-image"
                    src={banner.image}
                    alt={banner.title || 'Beautiva banner'}
                    onError={(e) => {
                        console.error(
                            'Banner image failed to load:',
                            banner.image
                        );

                        e.currentTarget.style.display = 'none';
                    }}
                />

                {/* DARK OVERLAY AND CONTENT */}
                <div className="dynamic-banner-overlay">

                    <div className="dynamic-banner-content">

                        {banner.subtitle && (
                            <p className="dynamic-banner-subtitle">
                                {banner.subtitle}
                            </p>
                        )}

                        <h1>{banner.title}</h1>

                        {banner.description && (
                            <p className="dynamic-banner-description">
                                {banner.description}
                            </p>
                        )}

                        {bannerButton.startsWith('http') ? (
                            <a
                                href={bannerButton}
                                className="dynamic-banner-button"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {banner.buttonText || 'Shop Now'}
                            </a>
                        ) : (
                            <Link
                                to={bannerButton}
                                className="dynamic-banner-button"
                            >
                                {banner.buttonText || 'Shop Now'}
                            </Link>
                        )}

                    </div>

                </div>

                {/* SLIDER CONTROLS */}
                {banners.length > 1 && (
                    <>
                        <button
                            className="dynamic-banner-arrow previous"
                            onClick={previousBanner}
                            aria-label="Previous banner"
                        >
                            <ChevronLeft size={25} />
                        </button>

                        <button
                            className="dynamic-banner-arrow next"
                            onClick={nextBanner}
                            aria-label="Next banner"
                        >
                            <ChevronRight size={25} />
                        </button>

                        <div className="dynamic-banner-dots">

                            {banners.map((item, index) => (
                                <button
                                    key={item._id || index}
                                    className={
                                        currentIndex === index
                                            ? 'dynamic-banner-dot active'
                                            : 'dynamic-banner-dot'
                                    }
                                    onClick={() => setCurrentIndex(index)}
                                    aria-label={`Go to banner ${index + 1}`}
                                />
                            ))}

                        </div>
                    </>
                )}

            </div>

        </section>
    );
}

export default DynamicBanner;