import { Link } from 'react-router-dom';
import './Hero.css';

function Hero() {
    return (
        <section className="hero">

            <div className="hero-content">

                <p className="hero-subtitle">
                    DISCOVER YOUR BEAUTY
                </p>

                <h1>
                    Glow More.
                    <br />
                    Shine Brighter.
                </h1>

                <p className="hero-description">
                    Discover your favourite beauty products
                    and bring out the best version of yourself.
                </p>

                <Link to="/products" className="hero-button">
                    SHOP NOW →
                </Link>

            </div>

        </section>
    );
}

export default Hero;