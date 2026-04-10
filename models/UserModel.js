const mongoose = require('mongoose')

// 1.创建schema -- 文档对象的数据结构 ，也就是约束条件
let UserSchema = mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    phone: String,
    email: String,
    role: {
        type: String,
        default: 'user'
    },
    avatar: {
        type: String,
        default: '/public/imgs/00.jpg'
    },
    token: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
})

// 2.创建model -- 模型对象，用来操作数据库
module.exports = mongoose.model('user', UserSchema)