import Navbar from '../components/navbar';
import Footer from '../components/footer';
import './about.css';

function About() {

    return (
        <>
            <Navbar />

            <div className="about-page">

                {/* HERO SECTION */}
                <section className="about-hero">

                    <p className="about-label">WELCOME TO BEAUTIVA</p>

                    <h1>
                        Your Beauty,
                        <span> Your Confidence.</span>
                    </h1>

                    <p>
                        Discover a world of beauty where skincare,
                        makeup and self-care come together.
                    </p>

                </section>


                {/* OUR STORY */}
                <section className="about-section">

                    <div className="about-content">

                        <h2>Our Story</h2>

                        <p>
                            Beautiva is an online beauty destination
                            created for everyone who loves exploring
                            beauty and self-care.
                        </p>

                        <p>
                            We bring together skincare, makeup,
                            haircare and your favourite beauty brands
                            in one convenient place.
                        </p>

                        <p>
                            Our goal is to make discovering beauty
                            products simple, enjoyable and accessible.
                        </p>

                    </div>

                </section>


                {/* MISSION AND VISION */}
                <section className="about-values">

                    <div className="about-value-card">

                        <h2>Our Mission</h2>

                        <p>
                            To make beauty shopping simple and enjoyable
                            by bringing a variety of beauty products
                            and brands together in one place.
                        </p>

                    </div>

                    <div className="about-value-card">

                        <h2>Our Vision</h2>

                        <p>
                            To create a trusted beauty destination
                            where everyone feels confident exploring
                            and expressing their personal style.
                        </p>

                    </div>

                </section>


                {/* WHY BEAUTIVA */}
                <section className="about-why">

                    <h2>Why Choose Beautiva?</h2>

                    <div className="about-features">

                        <div>
                            <h3>Beauty Collection</h3>
                            <p>
                                Explore skincare, makeup and haircare
                                products in one place.
                            </p>
                        </div>

                        <div>
                            <h3>Your Favourite Brands</h3>
                            <p>
                                Discover a variety of beauty brands
                                and their products.
                            </p>
                        </div>

                        <div>
                            <h3>Easy Shopping</h3>
                            <p>
                                Enjoy a convenient shopping experience
                                with easy order management.
                            </p>
                        </div>

                    </div>

                </section>


                {/* CLOSING */}
                <section className="about-closing">

                    <h2>Celebrate Your Beauty!</h2>

                    <p>
                        Because beauty is not about perfection.
                        It's about feeling confident in yourself.
                    </p>

                </section>

            </div>

            <Footer />
        </>
    );
}

export default About;