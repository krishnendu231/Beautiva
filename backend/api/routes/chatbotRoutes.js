const express = require('express');

const router = express.Router();

const {
    chatWithBeautiva
} = require('../controllers/chatbotController');

// Chat with Beautiva AI
router.post('/message', chatWithBeautiva);

module.exports = router;