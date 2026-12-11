const { GoogleGenAI } = require('@google/genai');
const Product = require('../models/product');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// ========================================
// BEAUTIVA CHATBOT
// ========================================

const chatWithBeautiva = async (req, res) => {

    try {

        const { message } = req.body;

        // Validate message
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a message.'
            });
        }

        if (message.length > 500) {
            return res.status(400).json({
                success: false,
                message: 'Message cannot exceed 500 characters.'
            });
        }

        // Check Gemini API key
        if (!process.env.GEMINI_API_KEY) {
            return res.status(503).json({
                success: false,
                message: 'Beauty Assistant is temporarily unavailable.'
            });
        }

        // ========================================
        // FIND REAL PRODUCTS FROM MONGODB
        // ========================================

        const searchWords = message
            .toLowerCase()
            .match(/[a-z0-9]+/g) || [];

        const ignoredWords = [
            'i', 'me', 'my', 'you', 'your', 'the',
            'a', 'an', 'is', 'are', 'for', 'of',
            'and', 'or', 'with', 'in', 'on', 'to',
            'suggest', 'recommend', 'show', 'find',
            'want', 'need', 'please', 'best', 'good'
        ];

        const keywords = searchWords.filter(
            word => !ignoredWords.includes(word)
        );

        // Search product name, brand and description
        const productFilter = {
            isActive: true,
            stock: { $gt: 0 }
        };

        if (keywords.length > 0) {

            const searchRegex = keywords
                .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
                .join('|');

            productFilter.$or = [
                { product_name: { $regex: searchRegex, $options: 'i' } },
                { brand: { $regex: searchRegex, $options: 'i' } },
                { description: { $regex: searchRegex, $options: 'i' } }
            ];
        }

        // Fetch available products
        let products = await Product.find(productFilter)
            .populate('category', 'category_name')
            .sort({ createdAt: -1 })
            .limit(15)
            .lean();

        // ========================================
        // BUDGET FILTER
        // ========================================

        const budgetMatch = message.match(
            /(?:under|below|less than|within|max|budget|₹|rs\.?|inr)\s*₹?\s*(\d+)/i
        );

        if (budgetMatch) {

            const budget = Number(budgetMatch[1]);

            products = products.filter(product => {

                const finalPrice =
                    product.price * (1 - (product.discount || 0) / 100);

                return finalPrice <= budget;
            });
        }

        // ========================================
        // PREPARE DATABASE PRODUCT INFORMATION
        // ========================================

        const productContext = products.map(product => {

            const finalPrice =
                product.price * (1 - (product.discount || 0) / 100);

            return {
                id: product._id.toString(),
                name: product.product_name,
                brand: product.brand,
                price: product.price,
                discount: product.discount || 0,
                finalPrice: Math.round(finalPrice * 100) / 100,
                category: product.category?.category_name || 'Beauty',
                description: product.description
            };

        });

        // ========================================
        // GEMINI PROMPT
        // ========================================

        const prompt = `
You are Beautiva Beauty Assistant.

Beautiva is an online beauty shopping store.

Your responsibilities:
1. Help customers with beauty and skincare questions.
2. Recommend suitable products from the supplied database.
3. Understand customer budgets and product preferences.
4. Be friendly, helpful and professional.

IMPORTANT RULES:

- Recommend ONLY products from the supplied database.
- Never invent product names, brands, prices or discounts.
- Never recommend unavailable products.
- Use only the supplied product IDs.
- If no suitable products exist, clearly tell the customer.
- Do not make medical diagnoses or promise medical results.
- Keep answers simple and conversational.

AVAILABLE PRODUCTS FROM MONGODB:

${JSON.stringify(productContext, null, 2)}

CUSTOMER MESSAGE:

${message}

Return ONLY valid JSON in this format:

{
    "reply": "Your friendly response to the customer.",
    "recommendedProductIds": ["product_id_1", "product_id_2"]
}

If no product recommendation is appropriate, return an empty array for recommendedProductIds.
`;

        // ========================================
        // CALL GEMINI API
        // ========================================

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
            contents: prompt
        });

        let responseText = response.text;

        // Remove possible Markdown formatting
        responseText = responseText
            .replace(/```json/gi, '')
            .replace(/```/g, '')
            .trim();

        const aiResult = JSON.parse(responseText);

        // ========================================
        // VALIDATE RECOMMENDED PRODUCTS
        // ========================================

        const validIds = new Set(
            products.map(product => product._id.toString())
        );

        const recommendedIds = Array.isArray(
            aiResult.recommendedProductIds
        )
            ? aiResult.recommendedProductIds
            : [];

        const recommendedProducts = products
            .filter(product =>
                recommendedIds.includes(product._id.toString()) &&
                validIds.has(product._id.toString())
            )
            .map(product => {

                const finalPrice =
                    product.price * (1 - (product.discount || 0) / 100);

                return {
                    _id: product._id,
                    product_name: product.product_name,
                    brand: product.brand,
                    price: product.price,
                    discount: product.discount || 0,
                    finalPrice: Math.round(finalPrice * 100) / 100,
                    image: product.image,
                    category: product.category?.category_name || 'Beauty',
                    stock: product.stock
                };
            });

        // ========================================
        // SEND RESPONSE
        // ========================================

        return res.status(200).json({

            success: true,

            reply: typeof aiResult.reply === 'string'
                ? aiResult.reply
                : 'How can I help you with your beauty shopping today?',

            products: recommendedProducts

        });

    } catch (error) {

        console.error('Beautiva Chatbot Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Sorry! I am unable to respond right now. Please try again.'
        });

    }
};

module.exports = {
    chatWithBeautiva
};