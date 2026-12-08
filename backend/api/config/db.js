const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing from .env");
        }

        const uri = normalizeMongoUri(process.env.MONGO_URI);
        await mongoose.connect(uri);

        console.log("MongoDB Atlas Connected Successfully");

    } catch (error) {

        throw new Error(`Database connection failed: ${error.message}`);
    }
};

const normalizeMongoUri = (uri) => {
    const match = uri.match(/^(mongodb(?:\+srv)?):\/\/([^:]+):(.*)@([^/?#]+)(.*)$/);
    if (!match) return uri;

    const [, scheme, username, password, host, suffix] = match;
    let decodedPassword = password;

    try {
        decodedPassword = decodeURIComponent(password);
    } catch {
        // Keep the original value if it is not valid percent encoding.
    }

    return `${scheme}://${encodeURIComponent(username)}:${encodeURIComponent(decodedPassword)}@${host}${suffix}`;
};

module.exports = connectDB;