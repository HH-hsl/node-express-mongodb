const express = require('express');
const {
    getAllOrders,
    getUserOrders,
    getOrderById,
    createOrder,
    cancelOrder,

    updateOrderStatus
} = require('../controller/OrderController');

const auth = require('../middlewares/auth');
const adminAuth = require('../middlewares/adminAuth');

const router = express.Router();

// 用户订单相关
router.get('/', auth, getAllOrders);
router.get('/:orderId', auth, getOrderById);
router.post('/', auth, createOrder);
router.put('/:orderId/cancel', auth, cancelOrder);

// 管理员订单管理
router.get('/admin/all', adminAuth, getUserOrders);
router.put('/:orderId/status', adminAuth, updateOrderStatus);

module.exports = router; 