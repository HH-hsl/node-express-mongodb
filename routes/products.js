// routes/products.js
const express = require('express');
const adminAuth = require('../middlewares/adminAuth')


const {
    getAllProducts,
    getProductById,
    addReview,
    createProduct,
    deleteProduct
} = require('../controller/ProductController');
const auth = require('../middlewares/auth');
const router = express.Router();

router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.post('/:id/reviews', auth, addReview);

// CURD - 操作
router.post('/', adminAuth, createProduct);
router.delete('/:id', adminAuth, deleteProduct);


module.exports = router;