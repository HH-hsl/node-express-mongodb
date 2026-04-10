
const express = require('express');
const {
    getComments,
    addComment,
    deleteComment,
    updateComment
} = require('../controller/CommentController');
const auth = require('../middlewares/auth');
const router = express.Router();

router.get('/', getComments); // 公开获取评论
router.post('/', auth, addComment); // 需要登录才能发表评论
router.put('/:commentId', auth, updateComment); // 需要登录才能编辑评论
router.delete('/:commentId', auth, deleteComment); // 需要登录才能删除评论

module.exports = router;