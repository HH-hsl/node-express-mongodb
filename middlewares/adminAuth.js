const jwt = require('jsonwebtoken');
const AdminModel = require('../models/AdminModel');
const { SERCET } = require('../config/config');

module.exports = async (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ message: '未授权访问' });
    }

    try {
        const decoded = jwt.verify(token, SERCET);

        // 验证管理员是否存在且角色正确
        const admin = await AdminModel.findById(decoded.adminId);
        if (!admin || admin.role !== 'admin') {
            return res.status(401).json({ message: '无管理员权限' });
        }

        req.admin = decoded;
        next();
    } catch (error) {
        res.json({ message: '无效的token' });
    }
};