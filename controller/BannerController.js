const BannerModel = require('../models/BannerModel');
const ProductModel = require('../models/ProductModel');


// 获取所有轮播图（包括非激活状态）
exports.getAllBanners = async (req, res) => {
    try {
        // 管理员查看所有轮播图（包括非激活状态）
        const banners = await BannerModel.find()
            .populate({
                path: 'productId',
                model: ProductModel, // 显式指定模型
                select: 'productName price images' // 选择需要的字段，注意：这里应该是 'name' 而不是 'productName'
            })
            .sort({ order: 1, createdAt: -1 });

        res.json({
            success: true,
            message: '获取所有轮播图成功',
            data: banners
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 添加轮播图
exports.createBanner = async (req, res) => {
    try {
        const { productId, img, order = 0 } = req.body;

        // 检查商品是否存在
        const product = await ProductModel.findById(productId);
        if (!product) {
            return res.status(404).json({ message: '商品不存在' });
        }

        const banner = new BannerModel({
            productId,
            img: img || '', // 如果没有指定图片，使用商品第一张图片
            order,
        });

        await banner.save();

        await banner.populate({
            path: 'productId',
            model: ProductModel, // 显式指定模型
            select: 'productName price images' // 选择需要的字段，注意：这里应该是 'name' 而不是 'productName'
        });

        res.json({
            success: true,
            data: banner,
            message: '轮播图添加成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 更新轮播图
exports.updateBanner = async (req, res) => {
    try {
        const { bannerId } = req.params;
        const { productId, img, order } = req.body;

        const banner = await BannerModel.findById(bannerId);
        if (!banner) {
            return res.status(404).json({ message: '轮播图不存在' });
        }

        if (productId) {
            const product = await ProductModel.findById(productId);
            if (!product) {
                return res.status(404).json({ message: '商品不存在' });
            }
            banner.productId = productId;
            banner.productName = product.name;
        }

        if (img !== undefined) banner.img = img;
        if (order !== undefined) banner.order = order;

        await banner.save();

        await banner.populate({
            path: 'productId',
            model: ProductModel, // 显式指定模型
            select: 'productName price images' // 选择需要的字段，注意：这里应该是 'name' 而不是 'productName'
        });
        res.json({
            success: true,
            data: banner,
            message: '轮播图更新成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 删除轮播图
exports.deleteBanner = async (req, res) => {
    try {
        const { bannerId } = req.params;

        const banner = await BannerModel.findById(bannerId);
        if (!banner) {
            return res.status(404).json({ message: '轮播图不存在' });
        }

        await BannerModel.findByIdAndDelete(bannerId);

        res.json({
            success: true,
            message: '轮播图删除成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 切换轮播图状态（启用/禁用）
exports.toggleBannerStatus = async (req, res) => {
    try {
        const { bannerId } = req.params;

        const banner = await BannerModel.findById(bannerId);
        if (!banner) {
            return res.status(404).json({ message: '轮播图不存在' });
        }

        banner.isActive = !banner.isActive;
        await banner.save();

        res.json({
            success: true,
            data: banner,
            message: `轮播图${banner.isActive ? '启用' : '禁用'}成功`
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};