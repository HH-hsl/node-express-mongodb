
const express = require('express');
const {
    getAddresses,
    getAddressById,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
} = require('../controller/AddressController');
const auth = require('../middlewares/auth');
const router = express.Router();

router.get('/', auth, getAddresses);
router.get('/:addressId', auth, getAddressById);
router.post('/', auth, createAddress);
router.put('/:addressId', auth, updateAddress);
router.delete('/:addressId', auth, deleteAddress);
router.put('/:addressId/set-default', auth, setDefaultAddress);

module.exports = router;