// middleware/auth.js
const jwt = require('jsonwebtoken');
const { SERCET } = require('../config/config');

module.exports = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ message: '未授权访问' });
    }

    try {
        const decoded = jwt.verify(token, SERCET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: '无效的token' });
    }
};