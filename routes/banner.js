const express = require('express');
const {
    getBanners,
    getAllBanners,
    createBanner,
    updateBanner,
    deleteBanner,
    toggleBannerStatus
} = require('../controller/BannerController');
const auth = require('../middlewares/auth');
const router = express.Router();


// 需要管理员权限的接口
router.get('/all', auth, getAllBanners);
router.post('/', auth, createBanner);
router.put('/:bannerId', auth, updateBanner);
router.delete('/:bannerId', auth, deleteBanner);


module.exports = router;