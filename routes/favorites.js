// routes/favorites.js
const express = require('express');
const {
    getFavorites,
    addFavorite,
    removeFavorite,
    checkFavorite
} = require('../controller/FavoriteController');
const auth = require('../middlewares/auth');
const router = express.Router();

router.get('/', auth, getFavorites);
router.post('/', auth, addFavorite);
router.delete('/:favoriteId', auth, removeFavorite);
router.get('/check/:productId', auth, checkFavorite);

module.exports = router;