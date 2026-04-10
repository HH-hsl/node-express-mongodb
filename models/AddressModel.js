const mongoose = require('mongoose')


let AddressSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    }, // 收货人姓名
    phone: {
        type: String,
        required: true
    }, // 收货人电话
    address: {
        type: String,
        required: true
    }, // 收货地址
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }, // 所属用户ID
    isDefault: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('address', AddressSchema)