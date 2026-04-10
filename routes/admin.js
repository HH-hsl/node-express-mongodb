const express = require('express');
const {
    adminLogin,
    adminRegister,
    updateAdminProfile,
    getUsers,
    deleteUser,
    getStats,
    getAllAdmins,
    getAdminById,
    deleteAdmin
} = require('../controller/AdminControllser');
const adminAuth = require('../middlewares/adminAuth');
const router = express.Router();


// 管理员登录注册（无需认证）
router.post('/login', adminLogin);
router.post('/register', adminRegister); // 通常只有超级管理员可以创建其他管理员

// 管理员个人资料（需要认证）
router.put('/profile', adminAuth, updateAdminProfile);
router.get('/', adminAuth, getAllAdmins);
router.get('/:adminId', adminAuth, getAdminById);
router.delete('/:adminId', adminAuth, deleteAdmin);

// 管理员后台功能（需要认证）
router.get('/users', adminAuth, getUsers);
router.delete('/users/:userId', adminAuth, deleteUser);
router.get('/stats', adminAuth, getStats);

module.exports = router;