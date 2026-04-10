const mongoose = require('mongoose')

// 订单详情内嵌模式
const OrderDetailSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    productName: {
        type: String,
        required: true
    },
    productImage: String,
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        default: 1
    },
    // 小计
    subtotal: {
        type: Number,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const OrderSchema = new mongoose.Schema({
    // 订单基本信息
    orderNumber: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // 订单状态
    status: {
        type: String,
        enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },

    // 金额信息
    totalAmount: {
        type: Number,
        required: true
    },

    // 支付信息
    paymentMethod: {
        type: String,
        default: ''
    },
    paymentStatus: {
        type: String,
        enum: ['unpaid', 'paid', 'refunded'],
        default: 'unpaid'
    },
    addressId: String,

    // 收货地址
    shippingAddress: {
        name: String,
        phone: String,
        address: String
    },

    // 订单备注
    note: String,

    // 时间戳
    orderDate: {
        type: Date,
        default: Date.now
    },
    paidAt: Date,
    shippedAt: Date,
    deliveredAt: Date,
    cancelledAt: Date,

    // 订单详情 - 内嵌数组（对应OrderDetail）
    orderDetails: [OrderDetailSchema],

    // 创建时间
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('order', OrderSchema)