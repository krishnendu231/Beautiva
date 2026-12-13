const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
    if (isConnected && mongoose.connection.readyState === 1) {
        return;
    }

    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing');
        }

        const uri = normalizeMongoUri(process.env.MONGO_URI);

        await mongoose.connect(uri);

        isConnected = mongoose.connection.readyState === 1;

        console.log('MongoDB Atlas Connected Successfully');

    } catch (error) {
        isConnected = false;
        throw new Error(`Database connection failed: ${error.message}`);
    }
};

const normalizeMongoUri = (uri) => {
    const match = uri.match(
        /^(mongodb(?:\+srv)?):\/\/([^:]+):(.*)@([^/?#]+)(.*)$/
    );

    if (!match) return uri;

    const [, scheme, username, password, host, suffix] = match;

    let decodedPassword = password;

    try {
        decodedPassword = decodeURIComponent(password);
    } catch {
        // Keep original password.
    }

    return `${scheme}://${encodeURIComponent(username)}:${encodeURIComponent(decodedPassword)}@${host}${suffix}`;
};

module.exports = connectDB;