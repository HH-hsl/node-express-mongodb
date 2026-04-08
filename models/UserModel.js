const mongoose = require('mongoose')

// 1.创建schema -- 文档对象的数据结构 ，也就是约束条件
let UserSchema = mongoose.Schema({
    username: String,
    password: String,
})

// 2.创建model -- 模型对象，用来操作数据库
let UserModel = mongoose.model('User', UserSchema)

module.exports = UserModel