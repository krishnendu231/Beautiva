import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Bot, X, Sparkles } from 'lucide-react';
import './chatbot.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Chatbot() {

    const [isOpen, setIsOpen] = useState(false);

    const [message, setMessage] = useState('');

    const [messages, setMessages] = useState([
        {
            role: 'bot',
            text: 'Hello! Welcome to Beautiva. 💗 I am your Beauty Assistant. How can I help you today?',
            products: []
        }
    ]);

    const [loading, setLoading] = useState(false);

    const messagesEndRef = useRef(null);

    // Scroll to latest message
    useEffect(() => {

        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth'
        });

    }, [messages, loading]);

    // Send message to backend
    const sendMessage = async (e) => {

        if (e) e.preventDefault();

        const userMessage = message.trim();

        if (!userMessage || loading) return;

        setMessages(prev => [
            ...prev,
            {
                role: 'user',
                text: userMessage,
                products: []
            }
        ]);

        setMessage('');

        setLoading(true);

        try {

            const response = await axios.post(
                `${API_URL}/api/chatbot/message`,
                {
                    message: userMessage
                }
            );

            if (response.data.success) {

                setMessages(prev => [
                    ...prev,
                    {
                        role: 'bot',
                        text: response.data.reply,
                        products: response.data.products || []
                    }
                ]);

            } else {

                throw new Error('Unable to get response.');

            }

        } catch (error) {

            console.error('Chatbot Error:', error);

            setMessages(prev => [
                ...prev,
                {
                    role: 'bot',
                    text: 'Sorry! I am unable to respond right now. Please try again. 💗',
                    products: []
                }
            ]);

        } finally {

            setLoading(false);

        }
    };

    // Close chatbot
    const closeChatbot = () => {
        setIsOpen(false);
    };

    return (

        <div className="beautiva-chatbot-container">

            {/* ================= CHAT WINDOW ================= */}

            {isOpen && (

                <div className="beautiva-chat-window">

                    {/* HEADER */}

                    <div className="beautiva-chat-header">

                        <div className="beautiva-chat-header-info">

                           <div className="beautiva-chat-avatar">
                            <Bot size={24} />
                        </div>
                            <div>
                                <h3>Beautiva Assistant</h3>

                                <span>
                                    ● Online | Beauty Expert
                                </span>
                            </div>

                        </div>

                        <button
                            className="beautiva-chat-close"
                            onClick={closeChatbot}
                            aria-label="Close chatbot"
                        >
                            ×
                        </button>

                    </div>

                    {/* MESSAGES */}

                    <div className="beautiva-chat-messages">

                        {messages.map((msg, index) => (

                            <div
                                key={index}
                                className={`beautiva-message-row ${
                                    msg.role === 'user'
                                        ? 'user-message-row'
                                        : 'bot-message-row'
                                }`}
                            >

                                <div className={`beautiva-message ${
                                    msg.role === 'user'
                                        ? 'user-message'
                                        : 'bot-message'
                                }`}>

                                    <p>{msg.text}</p>

                                </div>

                                {/* PRODUCT RECOMMENDATIONS */}

                                {msg.products?.length > 0 && (

                                    <div className="beautiva-chat-products">

                                        {msg.products.map(product => (

                                            <div
                                                className="beautiva-chat-product"
                                                key={product._id}
                                            >

                                                <Link
                                                    to={`/products/${product._id}`}
                                                    onClick={closeChatbot}
                                                    className="beautiva-chat-product-image"
                                                >

                                                    {product.image ? (

                                                        <img
                                                            src={product.image}
                                                            alt={product.product_name}
                                                        />

                                                    ) : (

                                                        <div className="chat-no-image">
                                                            💄
                                                        </div>

                                                    )}

                                                </Link>

                                                <div className="beautiva-chat-product-info">

                                                    <h4>
                                                        {product.product_name}
                                                    </h4>

                                                    <span className="chat-product-brand">
                                                        {product.brand}
                                                    </span>

                                                    <div className="chat-product-prices">

                                                        <strong>
                                                            ₹{product.finalPrice}
                                                        </strong>

                                                        {product.discount > 0 && (
                                                            <>
                                                                <del>
                                                                    ₹{product.price}
                                                                </del>

                                                                <span>
                                                                    {product.discount}% OFF
                                                                </span>
                                                            </>
                                                        )}

                                                    </div>

                                                    <Link
                                                        to={`/products/${product._id}`}
                                                        className="chat-view-product"
                                                        onClick={closeChatbot}
                                                    >
                                                        View Product
                                                    </Link>

                                                </div>

                                            </div>

                                        ))}

                                    </div>

                                )}

                            </div>

                        ))}

                        {/* TYPING INDICATOR */}

                        {loading && (

                            <div className="beautiva-message-row bot-message-row">

                                <div className="beautiva-message bot-message typing-message">

                                    <span></span>
                                    <span></span>
                                    <span></span>

                                </div>

                            </div>

                        )}

                        <div ref={messagesEndRef} />

                    </div>

                    {/* INPUT */}

                    <form
                        className="beautiva-chat-input"
                        onSubmit={sendMessage}
                    >

                        <input
                            type="text"
                            placeholder="Ask me about beauty products..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            maxLength={500}
                            disabled={loading}
                        />

                        <button
                            type="submit"
                            disabled={!message.trim() || loading}
                            aria-label="Send message"
                        >
                            ➤
                        </button>

                    </form>

                    <div className="beautiva-chat-footer">
                        Powered by Beautiva AI ✨
                    </div>

                </div>

            )}

            {/* ================= FLOATING BUTTON ================= */}

           <button
            className={`beautiva-chat-toggle ${
                isOpen ? 'chat-toggle-active' : ''
            }`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close chatbot' : 'Open Beautiva Beauty Assistant'}
        >
            {isOpen ? <X size={27} /> : <Bot size={30} />}
        </button>

        </div>

    );

}

export default Chatbot;