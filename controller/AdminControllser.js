const AdminModel = require('../models/AdminModel');
const md5 = require('md5');
const jwt = require('jsonwebtoken');
const { SERCET } = require('../config/config');

/**
 * 管理员登录
 * @route POST /api/admin/login
 * @access Public
 */
exports.adminLogin = async (req, res) => {
    try {
        const { username, password } = req.body;

        // 查找管理员
        const admin = await AdminModel.findOne({ username });
        if (!admin) {
            return res.status(400).json({ message: '管理员账号不存在' });
        }

        // 验证密码 (使用md5加密后对比)
        const hashedPassword = md5(password);
        if (hashedPassword !== admin.password) {
            return res.status(400).json({ message: '密码错误' });
        }

        // 生成JWT token
        const token = jwt.sign(
            { adminId: admin._id, role: 'admin' },
            SERCET,
            { expiresIn: '7d' }
        );

        admin.token = token;
        await admin.save();

        res.json({
            success: true,
            token,
            message: '登录成功',
            admin: {
                id: admin._id,
                username: admin.username,
                email: admin.email,
                phone: admin.phone,
                role: admin.role,
                avatar: admin.avatar
            }
        });
    } catch (error) {
        res.json({ code: '1001', message: "服务器出错", data: error.message });
    }
};

/**
 * 管理员注册
 * @route POST /api/admin/register
 * @access Public
 */
exports.adminRegister = async (req, res) => {
    try {
        const { username, password, phone, email } = req.body;

        // 检查管理员是否已存在
        let admin = await AdminModel.findOne({ username });
        if (admin) {
            return res.status(400).json({ message: '管理员用户名已存在' });
        }

        // 创建新管理员 (使用md5加密密码)
        admin = new AdminModel({
            username,
            password: md5(password),
            phone,
            email,
            role: 'admin',
            avatar: "/public/img/00.png"
        });

        await admin.save();

        // 生成JWT token
        const token = jwt.sign(
            { adminId: admin._id, role: 'admin' },
            SERCET,
            { expiresIn: '7d' }
        );

        admin.token = token;
        await admin.save();

        res.status(201).json({
            success: true,
            token,
            admin: {
                id: admin._id,
                username: admin.username,
                email: admin.email,
                phone: admin.phone,
                role: admin.role,
                avatar: "/public/img/00.png" // 默认头像路径
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * 管理员专用功能：获取全部管理员信息
 * @route GET /api/admin/admins
 * @access Private (需要超级管理员权限)
 */
exports.getAllAdmins = async (req, res) => {
    try {
        // 获取查询参数，设置默认值
        const { page = 1, limit = 10, search } = req.query;

        // 构建查询过滤条件
        let filter = {};
        if (search) {
            // 如果有搜索关键词，使用正则表达式在用户名、邮箱和手机号中搜索
            filter.$or = [
                { username: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        // 并行查询管理员数据和总数，提高性能
        const [admins, total] = await Promise.all([
            AdminModel.find(filter)
                .select('-password -token') // 不返回密码和token字段
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 }), // 按创建时间降序排列
            AdminModel.countDocuments(filter)
        ]);

        // 返回查询结果和分页信息
        res.json({
            success: true,
            data: admins,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                total
            }
        });
    } catch (error) {
        res.json({ code: "4001", message: error.message });
    }
};

/**
 * 管理员专用功能：根据ID获取管理员信息
 * @route GET /api/admin/admins/:adminId
 * @access Private (需要超级管理员权限)
 */
exports.getAdminById = async (req, res) => {
    try {
        const { adminId } = req.params;

        // 查找管理员
        const admin = await AdminModel.findById(adminId).select('-password -token');

        // 检查管理员是否存在
        if (!admin) {
            return res.status(404).json({ message: '管理员不存在' });
        }

        // 返回管理员信息
        res.json({
            success: true,
            message: '获取管理员信息成功',
            data: admin
        });
    } catch (error) {
        res.status(500).json({ code: "4001", message: error.message });
    }
};


/**
 * 管理员专用功能：根据ID删除管理员
 * @route DELETE /api/admin/admins/:adminId
 * @access Private (需要超级管理员权限)
 */
exports.deleteAdmin = async (req, res) => {
    try {
        const { adminId } = req.params;
        const currentAdminId = req.admin.adminId;

        // 检查是否尝试删除当前登录的管理员
        if (adminId === currentAdminId) {
            return res.status(400).json({ message: '不能删除当前登录的管理员账号' });
        }

        // 检查管理员是否存在
        const admin = await AdminModel.findById(adminId);
        if (!admin) {
            return res.status(404).json({ message: '管理员不存在' });
        }

        // 删除管理员
        await AdminModel.findByIdAndDelete(adminId);

        res.json({
            success: true,
            message: '管理员已成功删除'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



/**
 * 更新管理员资料
 * @route PUT /api/admin/profile
 * @access Private (需要管理员权限)
 */
exports.updateAdminProfile = async (req, res) => {
    try {
        // 构建更新对象，只允许更新指定字段
        const updates = {};
        Object.keys(req.body).forEach(key => {
            if (['username', 'phone', 'email', 'avatar'].includes(key)) {
                updates[key] = req.body[key];
            }
        });

        // 更新管理员信息
        const admin = await AdminModel.findByIdAndUpdate(
            req.admin.adminId,
            updates,
            { new: true } // 返回更新后的文档
        );

        res.json({
            success: true,
            message: '管理员资料更新成功',
            admin
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


/**
 * 管理员专用功能：获取用户列表
 * @route GET /api/admin/users
 * @access Private (需要管理员权限)
 */
exports.getUsers = async (req, res) => {
    try {
        // 获取查询参数，设置默认值
        const { page = 1, limit = 10, search } = req.query;

        // 构建查询过滤条件
        let filter = {};
        if (search) {
            // 如果有搜索关键词，使用正则表达式在用户名、邮箱和手机号中搜索
            filter.$or = [
                { username: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        // 引入用户模型
        const UserModel = require('../models/UserModel');

        // 并行查询用户数据和总数，提高性能
        const [users, total] = await Promise.all([
            UserModel.find(filter)
                .select('-password') // 不返回密码字段
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 }), // 按创建时间降序排列
            UserModel.countDocuments(filter)
        ]);

        // 返回查询结果和分页信息
        res.json({
            success: true,
            data: users,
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

/**
 * 管理员专用功能：删除用户
 * @route DELETE /api/admin/users/:userId
 * @access Private (需要管理员权限)
 */
exports.deleteUser = async (req, res) => {
    try {
        const { userId } = req.params;

        // 引入相关模型
        const UserModel = require('../models/UserModel');
        const CommentModel = require('../models/CommentModel');
        const AddressModel = require('../models/AddressModel');

        // 检查用户是否存在
        const user = await UserModel.findById(userId);
        if (!user) {
            return res.status(404).json({ message: '用户不存在' });
        }

        // 使用Promise.all并行删除用户的所有关联数据，提高性能
        // 注意：不删除用户的收藏夹数据，因为收藏夹是用户个人隐私数据
        await Promise.all([
            CommentModel.deleteMany({ userId }),
            AddressModel.deleteMany({ userId }),
            UserModel.findByIdAndDelete(userId)
        ]);

        res.json({
            success: true,
            message: '用户及其关联数据已成功删除'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


/**
 * 管理员专用功能：获取统计信息
 * @route GET /api/admin/stats
 * @access Private (需要管理员权限)
 */
exports.getStats = async (req, res) => {
    try {
        // 引入相关模型
        const UserModel = require('../models/UserModel');
        const ProductModel = require('../models/ProductModel');
        const OrderModel = require('../models/OrderModel'); // 假设有订单模型

        // 获取今日开始时间（用于统计今日新增数据）
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        // 并行查询各项统计数据，提高性能
        const [
            totalUsers,
            totalProducts,
            totalOrders,
            todayUsers,
            todayOrders
        ] = await Promise.all([
            UserModel.countDocuments(),
            ProductModel.countDocuments(),
            OrderModel ? OrderModel.countDocuments() : 0,
            UserModel.countDocuments({
                createdAt: { $gte: todayStart }
            }),
            OrderModel ? OrderModel.countDocuments({
                createdAt: { $gte: todayStart }
            }) : 0
        ]);

        // 返回统计数据
        res.json({
            success: true,
            data: {
                totalUsers,
                totalProducts,
                totalOrders,
                todayUsers,
                todayOrders
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
