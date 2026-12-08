import { Link } from 'react-router-dom';
import './brandcard.css';

function BrandCard({ brand }) {
    return (
        <Link
            to={`/brands/${brand._id}`}
            className="brand-card"
        >
            <div className="brand-logo">
                {brand.logo ? (
                    <img
                        src={brand.logo}
                        alt={brand.brand_name}
                    />
                ) : (
                    <h3>{brand.brand_name}</h3>
                )}
            </div>

            <p>{brand.brand_name}</p>
        </Link>
    );
}

export default BrandCard;