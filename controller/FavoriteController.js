// controllers/favoriteController.js
const FavoriteModel = require('../models/FavoriteModel');
const ProductModel = require('../models/ProductModel');

// 获取用户收藏列表
exports.getFavorites = async (req, res) => {
    try {
        const favorites = await FavoriteModel.find({ userId: req.user.userId })
            .populate(
                {
                    path: 'productId',
                    model: ProductModel,  // 直接使用导入的模型
                    select: 'productName price images'
                }
            )
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: favorites
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 添加商品到收藏
exports.addFavorite = async (req, res) => {
    try {
        const { productId } = req.body;

        // 检查商品是否存在
        const product = await ProductModel.findById(productId);
        if (!product) {
            return res.status(404).json({ message: '商品不存在' });
        }

        // 检查是否已收藏
        const existingFavorite = await FavoriteModel.findOne({
            userId: req.user.userId,
            productId
        });

        if (existingFavorite) {
            return res.status(400).json({ message: '商品已在收藏夹中' });
        }

        // 创建新的收藏记录
        const favorite = new FavoriteModel({
            userId: req.user.userId,
            productId,
            productInfo: {
                productName: product.productName,
                imgUrl: product.images[0],
                price: product.price
            }

        });

        await favorite.save();

        res.json({
            success: true,
            data: favorite,
            message: '收藏成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 删除指定收藏记录 -功能：从用户的收藏列表中删除指定的收藏项
exports.removeFavorite = async (req, res) => {
    try {
        const { favoriteId } = req.params;

        const favorite = await FavoriteModel.findById(favoriteId);
        if (!favorite) {
            return res.status(404).json({ message: '收藏记录不存在' });
        }

        if (favorite.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({ message: '无权限操作' });
        }

        await FavoriteModel.findByIdAndDelete(favoriteId);

        res.json({
            success: true,
            message: '取消收藏成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 查询用户是否收藏 -功能：检查用户是否已收藏某个商品
exports.checkFavorite = async (req, res) => {
    try {
        const { productId } = req.params;

        const favorite = await FavoriteModel.findOne({
            userId: req.user.userId,
            productId
        });

        res.json({
            success: true,
            isFavorite: !!favorite
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};