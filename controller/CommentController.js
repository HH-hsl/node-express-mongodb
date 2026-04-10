const CommentModel = require('../models/CommentModel');
const UserModel = require('../models/UserModel');

// 获取评论列表
exports.getComments = async (req, res) => {
    try {
        const { postId, page = 1, limit = 10 } = req.query;

        let filter = {};
        if (postId) {
            filter.postId = postId;
        }

        const comments = await CommentModel.find(filter)
            .populate('userId', 'username avatar')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await CommentModel.countDocuments(filter);

        res.json({
            success: true,
            data: comments,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                total
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 添加评论
exports.addComment = async (req, res) => {
    try {
        const { postId, content } = req.body;

        // 检查用户是否存在
        const user = await UserModel.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: '用户不存在' });
        }

        // 创建评论
        const comment = new CommentModel({
            postId,
            userId: req.user.userId,
            content,
            userName: user.username,
            userAvatar: user.avatar
        });

        await comment.save();

        // 填充用户信息后返回
        await comment.populate('userId', 'username avatar');

        res.json({
            success: true,
            data: comment,
            message: '评论发布成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// 删除评论
exports.deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;

        const comment = await CommentModel.findById(commentId);
        if (!comment) {
            return res.status(404).json({ message: '评论不存在' });
        }

        if (comment.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({ message: '无权限删除此评论' });
        }

        await CommentModel.findByIdAndDelete(commentId);

        res.json({
            success: true,
            message: '评论删除成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// 更新评论, ps：正常情况应该修改不了评论，要么复制要么删除,可以添加 复制操作
exports.updateComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        const { content } = req.body;

        const comment = await CommentModel.findById(commentId);
        if (!comment) {
            return res.status(404).json({ message: '评论不存在' });
        }

        if (comment.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({ message: '无权限编辑此评论' });
        }

        comment.content = content;
        await comment.save();

        res.json({
            success: true,
            data: comment,
            message: '评论更新成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};