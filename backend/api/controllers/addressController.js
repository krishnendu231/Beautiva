const mongoose = require('mongoose');
const Address = require('../models/address');


// ADDRESS FIELDS
const allowedFields = [
    'fullName',
    'phone',
    'alternatePhone',
    'addressLine',
    'landmark',
    'city',
    'state',
    'pincode',
    'addressType'
];


// ADD ADDRESS
exports.addAddress = async (req, res) => {

    try {

        const userId = req.user.id;

        const {
            fullName,
            phone,
            alternatePhone,
            addressLine,
            landmark,
            city,
            state,
            pincode,
            addressType
        } = req.body;


        if (
            !fullName ||
            !phone ||
            !addressLine ||
            !city ||
            !state ||
            !pincode
        ) {

            return res.status(400).json({
                message: 'Please provide all required fields.'
            });

        }


        const address = await Address.create({

            user: userId,

            fullName,
            phone,
            alternatePhone,
            addressLine,
            landmark,
            city,
            state,
            pincode,
            addressType

        });


        res.status(201).json({

            message: 'Address added successfully!',

            address

        });

    } catch (error) {

        console.error('Add Address Error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};



// GET USER ADDRESSES
exports.getAddresses = async (req, res) => {

    try {

        const userId = req.user.id;

        const addresses = await Address.find({

            user: userId

        }).sort({

            isDefault: -1,
            createdAt: -1

        });


        res.status(200).json({

            count: addresses.length,

            addresses

        });

    } catch (error) {

        console.error('Get Addresses Error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};



// UPDATE ADDRESS
exports.updateAddress = async (req, res) => {

    try {

        const userId = req.user.id;
        const { id } = req.params;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: 'Invalid address ID.'
            });

        }


        // ONLY ALLOW ADDRESS FIELDS TO BE UPDATED
        const updateData = {};

        allowedFields.forEach(field => {

            if (req.body[field] !== undefined) {

                updateData[field] = req.body[field];

            }

        });


        if (Object.keys(updateData).length === 0) {

            return res.status(400).json({
                message: 'No valid address fields provided.'
            });

        }


        const address = await Address.findOneAndUpdate(

            {
                _id: id,
                user: userId
            },

            updateData,

            {
                new: true,
                runValidators: true
            }

        );


        if (!address) {

            return res.status(404).json({
                message: 'Address not found.'
            });

        }


        res.status(200).json({

            message: 'Address updated successfully!',

            address

        });

    } catch (error) {

        console.error('Update Address Error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};



// DELETE ADDRESS
exports.deleteAddress = async (req, res) => {

    try {

        const userId = req.user.id;
        const { id } = req.params;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: 'Invalid address ID.'
            });

        }


        const address = await Address.findOneAndDelete({

            _id: id,
            user: userId

        });


        if (!address) {

            return res.status(404).json({
                message: 'Address not found.'
            });

        }


        res.status(200).json({

            message: 'Address deleted successfully!'

        });

    } catch (error) {

        console.error('Delete Address Error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};



// SET DEFAULT ADDRESS
exports.setDefaultAddress = async (req, res) => {

    try {

        const userId = req.user.id;
        const { id } = req.params;


        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({
                message: 'Invalid address ID.'
            });

        }


        // CHECK ADDRESS OWNERSHIP
        const address = await Address.findOne({

            _id: id,
            user: userId

        });


        if (!address) {

            return res.status(404).json({
                message: 'Address not found.'
            });

        }


        // REMOVE DEFAULT STATUS FROM OTHER ADDRESSES
        await Address.updateMany(

            { user: userId },

            { $set: { isDefault: false } }

        );


        // SET SELECTED ADDRESS AS DEFAULT
        address.isDefault = true;

        await address.save();


        res.status(200).json({

            message: 'Default address updated successfully!',

            address

        });

    } catch (error) {

        console.error('Set Default Address Error:', error);

        res.status(500).json({
            message: error.message
        });

    }

};