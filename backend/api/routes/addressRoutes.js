const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authmiddleware');

const {
    addAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
    setDefaultAddress
} = require('../controllers/addressController');

// ADD ADDRESS
router.post('/add', authMiddleware, addAddress);

// GET LOGGED-IN USER ADDRESSES
router.get('/', authMiddleware, getAddresses);

// UPDATE ADDRESS
router.put('/:id', authMiddleware, updateAddress);

// DELETE ADDRESS
router.delete('/:id', authMiddleware, deleteAddress);

// SET DEFAULT ADDRESS
router.put('/:id/default', authMiddleware, setDefaultAddress);

module.exports = router;