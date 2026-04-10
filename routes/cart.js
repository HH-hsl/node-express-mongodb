// routes/cart.js
const express = require('express');
const {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart
} = require('../controller/CartController');
const auth = require('../middlewares/auth');
const router = express.Router();

router.get('/', auth, getCart);
router.post('/', auth, addToCart);
router.put('/:cartId', auth, updateCartItem);
router.delete('/:cartId', auth, removeFromCart);

module.exports = router;