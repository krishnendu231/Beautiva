import { useEffect, useState } from 'react';
import API from '../api/axios';

import Navbar from '../components/navbar';
import CategoryCard from '../components/Categorycard';
import Footer from '../components/footer';

import './categories.css';

function Categories() {

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const categoryImages = {
        skincare: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500',
        facecare: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500',
        soap: 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?w=500',
        sanitizer: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?w=500'
    };

    const fetchCategories = async () => {

        try {

            const response = await API.get('/categories');

            const categoryList = Array.isArray(response.data)
                ? response.data
                : response.data.data || response.data.categories || [];

            setCategories(
                categoryList.filter(category => category.isActive !== false)
            );

        } catch (error) {

            console.error(
                'Category Fetch Error:',
                error.response?.data || error.message
            );

            setError('Unable to load categories. Please try again later.');

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchCategories();
    }, []);

    return (

        <>
            <Navbar />

            <main className="categories-page">

                <section className="categories-hero">

                    <h1>Explore Categories</h1>

                    <p>
                        Discover your favourite beauty essentials
                        and find everything you need in one place.
                    </p>

                </section>

                <section className="categories-content">

                    <div className="categories-heading">

                        <h2>Shop By Category</h2>

                        <p>
                            Find the perfect products for your beauty routine.
                        </p>

                    </div>

                    {loading ? (

                        <p className="categories-message">
                            Loading categories...
                        </p>

                    ) : error ? (

                        <p className="categories-message error">
                            {error}
                        </p>

                    ) : categories.length > 0 ? (

                        <div className="categories-grid">

                            {categories.map(category => (

                                <CategoryCard
                                    key={category._id}
                                    name={category.category_name}
                                    image={
                                        category.image ||
                                        categoryImages[
                                            category.category_name.toLowerCase()
                                        ] ||
                                        'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500'
                                    }
                                    link={`/products?category=${encodeURIComponent(category.category_name)}`}
                                />

                            ))}

                        </div>

                    ) : (

                        <p className="categories-message">
                            No categories available currently.
                        </p>

                    )}

                </section>

            </main>

            <Footer />
        </>

    );

}

export default Categories;