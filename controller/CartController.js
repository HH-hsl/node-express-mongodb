const CartModel = require('../models/CartModel')
const ProductModel = require('../models/ProductModel')

// 获取购物车列表
exports.getCart = async (req, res) => {
    try {

        const cartItems = await CartModel.find({ userId: req.user.userId })
            .populate({
                path: 'productId',
                model: ProductModel, // 显式指定模型
                select: 'productName price images' // 选择需要的字段，注意：这里应该是 'name' 而不是 'productName'
            })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            message: '获取购物车列表成功',
            data: cartItems
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 添加商品到购物车
exports.addToCart = async (req, res) => {
    try {

        const { productId, quantity = 1 } = req.body;
        const userId = req.user.userId;

        // 检查商品是否存在
        const product = await ProductModel.findById(productId);
        if (!product) {
            return res.status(404).json({ message: '商品不存在' });
        }

        // 检查库存
        if (quantity > product.stock) {
            return res.status(400).json({ message: '库存不足' });
        }

        // 检查购物车中是否已有该商品
        let cartItem = await CartModel.findOne({
            userId: userId,
            productId
        });

        if (cartItem) {
            // 更新数量
            cartItem.quantity += quantity;
            if (cartItem.quantity > product.stock) {
                return res.status(400).json({ message: '库存不足' });
            }
        } else {
            // 新增购物车项
            cartItem = new CartModel({
                userId: userId,
                productId,
                quantity,
                productName: product.name,
                imgUrl: product.images && product.images.length > 0 ? product.images[0] : '',
                price: product.price
            });
        }

        await cartItem.save();

        res.json({
            success: true,
            data: cartItem
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 更新购物车项
exports.updateCartItem = async (req, res) => {
    try {
        const { cartId } = req.params;
        const { quantity } = req.body;

        const cartItem = await CartModel.findById(cartId);
        if (!cartItem) {
            return res.status(404).json({ message: '购物车项不存在' });
        }

        if (cartItem.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({ message: '无权限操作' });
        }

        // 检查库存
        const product = await ProductModel.findById(cartItem.productId);
        if (quantity > product.stock) {
            return res.status(400).json({ message: '库存不足' });
        }

        cartItem.quantity = quantity;
        await cartItem.save();

        res.json({
            success: true,
            data: cartItem
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 从购物车中删除商品
exports.removeFromCart = async (req, res) => {
    try {
        const { cartId } = req.params;

        const cartItem = await CartModel.findById(cartId);
        if (!cartItem) {
            return res.status(404).json({ message: '购物车项不存在' });
        }

        if (cartItem.userId.toString() !== req.user.userId.toString()) {
            return res.status(403).json({ message: '无权限操作' });
        }

        await CartModel.findByIdAndDelete(cartId);

        res.json({
            success: true,
            message: '删除成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};