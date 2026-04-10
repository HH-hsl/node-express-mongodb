const UserModel = require('../models/UserModel');
const md5 = require('md5');
const jwt = require('jsonwebtoken');
const { SERCET } = require('../config/config')

// 注册这里需要设置默认头像和昵称，要不要使用电话来注册，提供默认昵称呢
// 用户注册
exports.register = async (req, res) => {
    try {
        const { username, password, phone, email } = req.body;

        // 检查用户是否已存在
        let user = await UserModel.findOne({ username });
        if (user) {
            return res.status(400).json({ message: '用户名已存在' });
        }

        // 使用md5加密密码
        const hashedPassword = md5(password);

        // 创建新用户
        user = new UserModel({
            username,
            password: hashedPassword,
            phone,
            email
        });

        // 保存用户模型数据到数据库
        // 使用 await 关键字等待保存操作完成
        await user.save();

        // 生成JWT token
        const token = jwt.sign(
            { userId: user._id, role: user.role },
            SERCET,
            { expiresIn: '7d' }
        );

        // 将生成的token赋值给用户对象的token属性
        user.token = token;
        await user.save();

        res.json({
            success: true,
            token,
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    avatar: user.avatar,
                    createdAt: user.createdAt
                }
            }
        });
    } catch (error) {
        res.json({ code: '2000', message: error.message });
    }
};

// 用户登录
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // 查找用户
        const user = await UserModel.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: '用户名或密码错误' });
        }

        // 验证密码（假设仍然用md5加密）
        const hashedPassword = md5(password);
        if (user.password !== hashedPassword) {
            return res.status(400).json({ message: '用户名或密码错误' });
        }

        // 生成JWT token
        const token = jwt.sign(
            { userId: user._id, role: user.role },
            SERCET,
            { expiresIn: '7d' }
        );

        user.token = token;
        await user.save();

        res.json({
            success: true,
            token,
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    avatar: user.avatar
                }
            }
        });
    } catch (error) {
        res.json({ code: '2000', message: error.message });
    }
};

// 更新用户信息
exports.updateProfile = async (req, res) => {
    try {
        const updates = {};
        Object.keys(req.body).forEach(key => {
            if (['username', 'phone', 'email', 'avatar'].includes(key)) {
                updates[key] = req.body[key];
            }
        });

        const user = await UserModel.findByIdAndUpdate(
            req.user.userId,
            updates,
            { new: true }
        );

        res.json({
            success: true,
            user
        });
    } catch (e) {
        res.json({
            code: '1001',
            msg: '更新失败',
            data: e.message
        })
    }
};


