import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ImageOff } from 'lucide-react';
import './CategoryCard.css';

function CategoryCard({ name, image, images = [], link }) {

    const imageList = useMemo(() => {
        const uploadedImages = images
            .map(item => typeof item === 'string' ? item : item?.url)
            .filter(Boolean);

        if (uploadedImages.length > 0) {
            return [...new Set(uploadedImages)];
        }

        return image ? [image] : [];
    }, [images, image]);

    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        setCurrentIndex(0);

        if (imageList.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex(previous =>
                (previous + 1) % imageList.length
            );
        }, 5000);

        return () => clearInterval(interval);

    }, [imageList]);

    const currentImage = imageList[currentIndex];

    return (
        <Link to={link || '/products'} className="category-card">

            <div className="category-image">

                {currentImage ? (
                    <img
                        key={currentImage}
                        src={currentImage}
                        alt={name}
                        loading="lazy"
                        className="category-slide-image"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                ) : (
                    <div className="category-no-image">
                        <ImageOff size={35} />
                    </div>
                )}

                <div className="category-image-overlay"></div>

                <div className="category-card-content">
                    <h3>{name}</h3>

                    <span className="category-explore">
                        Explore <ArrowUpRight size={17} />
                    </span>
                </div>

            </div>

        </Link>
    );
}

export default CategoryCard;