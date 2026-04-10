const mongoose = require('mongoose')


let BannerSchema = mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    },
    link: {
        type: String,
        default: ''
    }, // 跳转链接
    img: String, // 轮播图图片路径
    order: {
        type: Number,
        default: 0
    }, // 显示顺序
    createdAt: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('banner', BannerSchema)