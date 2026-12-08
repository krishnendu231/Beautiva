import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import './CategoryCard.css';

function CategoryCard({ name, image, link }) {

    return (

        <Link
            to={link || '/products'}
            className="category-card"
        >

            <div className="category-image">

                <img
                    src={image}
                    alt={name}
                    loading="lazy"
                    onError={(e) => {
                        e.target.src =
                            'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500';
                    }}
                />

                <div className="category-image-overlay"></div>

                <div className="category-card-content">

                    <h3>{name}</h3>

                    <span className="category-explore">
                        Explore
                        <ArrowUpRight size={17} />
                    </span>

                </div>

            </div>

        </Link>

    );

}

export default CategoryCard;