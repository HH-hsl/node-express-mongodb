const mongoose = require('mongoose')


let CommentSchema = mongoose.Schema({
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true
    },
    userName: String,  // 关联查询结果
    userAvatar: String, // 关联查询结果
    createdAt: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('comment', CommentSchema)