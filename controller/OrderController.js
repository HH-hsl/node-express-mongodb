// controllers/orderController.js
const OrderModel = require('../models/OrderModel');
const CartModel = require('../models/CartModel');
const ProductModel = require('../models/ProductModel');
const AddressModel = require('../models/AddressModel');
const UserModel = require('../models/UserModel');

/**
 * 获取用户订单列表-admin
 */
exports.getUserOrders = async (req, res) => {
    try {

        const { page = 1, limit = 10, status, userId } = req.query;

        // 管理员可按 userId 筛选，或查全部订单；移除默认的 userId 过滤
        let filter = {};
        // 可选：按状态筛选
        if (status) {
            filter.status = status;
        }
        // 可选：管理员按用户ID筛选订单
        if (userId) {
            filter.userId = userId;
        }

        const orders = await OrderModel.find(filter)
            .populate({
                path: 'userId',
                model: UserModel, // 显式指定模型
                select: 'username email phone' // 选择需要的字段，注意：这里应该是 'name' 而不是 'productName'
            })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await OrderModel.countDocuments(filter);

        res.json({
            success: true,
            data: orders,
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
 * 获取订单详情
 */
exports.getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await OrderModel.findOne({
            _id: orderId,
            userId: req.user.userId
        });

        if (!order) {
            return res.status(404).json({ message: '订单不存在' });
        }

        res.json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * 创建订单
 * @route POST /api/orders
 * @access Private (需要用户登录)
 */
exports.createOrder = async (req, res) => {
    try {
        const { items, addressId, paymentMethod } = req.body;
        const userId = req.user.userId;

        // 1. 验证并获取收货地址详情
        const address = await AddressModel.findById(addressId);
        if (!address) {
            return res.status(400).json({
                success: false,
                message: '所选收货地址不存在'
            });
        }

        // 组装收货地址信息，快照保存至订单中（防止用户后续修改地址影响历史订单）
        const shippingAddressInfo = {
            name: address.name,
            phone: address.phone,
            address: address.address,
        };

        // 2. 验证商品并计算总价
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: '订单商品不能为空'
            });
        }

        let totalAmount = 0;
        const orderDetails = [];
        const productIds = items.map(item => item.productId);

        // 批量查询商品信息，减少数据库查询次数
        const products = await ProductModel.find({ _id: { $in: productIds } });
        const productMap = new Map(products.map(p => [p._id.toString(), p]));

        for (const item of items) {
            const product = productMap.get(item.productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: `商品ID ${item.productId} 不存在`
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `商品 ${product.name} 库存不足，当前库存: ${product.stock}`
                });
            }

            const subtotal = product.price * item.quantity;
            totalAmount += subtotal;

            // 组装订单详情，保存商品快照信息
            orderDetails.push({
                productId: product._id,
                productName: product.productName,
                productImage: product.images && product.images.length > 0 ? product.images[0] : '',
                price: product.price,
                quantity: item.quantity,
                subtotal
            });
        }

        // 3. 批量扣减库存
        const bulkOps = items.map(item => ({
            updateOne: {
                filter: { _id: item.productId },
                update: { $inc: { stock: -item.quantity, sales: item.quantity } }
            }
        }));

        await ProductModel.bulkWrite(bulkOps);

        // 4. 创建订单
        const orderNumber = `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`;
        const newOrder = new OrderModel({
            orderNumber,
            userId,
            addressId,
            shippingAddress: shippingAddressInfo,
            orderDetails,
            totalAmount,
            paymentMethod,
            status: 'pending' // 明确设置初始状态
        });

        await newOrder.save();

        // 5. 清空购物车
        await CartModel.deleteMany({
            userId,
            productId: { $in: productIds }
        });

        // 6. 返回结果（重新查询以填充关联数据）
        const populatedOrder = await OrderModel.findById(newOrder._id)
            .populate(
                {
                    path: 'userId',
                    model: UserModel, // 显式指定模型
                    select: 'username email phone' // 选择需要的字段，注意：这里应该是 'name' 而不是 'productName'
                }
            )
            .populate('addressId');

        res.status(200).json({
            success: true,
            data: populatedOrder,
            message: '订单创建成功'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "服务器内部错误"
        });
    }
};


/**
 * 取消订单
 */
exports.cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await OrderModel.findOne({
            _id: orderId,
            userId: req.user.userId
        });

        if (!order) {
            return res.status(404).json({ message: '订单不存在' });
        }

        if (order.status !== 'pending') {
            return res.status(400).json({ message: '订单状态不允许取消' });
        }

        order.status = 'cancelled';
        order.cancelledAt = new Date();
        await order.save();

        // 恢复商品库存
        for (const detail of order.orderDetails) {
            await ProductModel.findByIdAndUpdate(
                detail.productId,
                { $inc: { stock: detail.quantity } }
            );
        }

        res.json({
            success: true,
            data: order,
            message: '订单已取消'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * 用户获取所有订单
 */
exports.getAllOrders = async (req, res) => {
    try {

        // 获取查询参数，设置默认值
        const { page = 1, limit = 10, status } = req.query;

        // 构建查询过滤条件，只查询当前用户的订单
        let filter = { userId: req.user.userId };
        if (status) {
            filter.status = status;
        }

        // 并行查询订单数据和总数
        const [orders, total] = await Promise.all([
            OrderModel.find(filter)
                .populate('userId', 'username email phone')
                .sort({ createdAt: -1 })
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit)),
            OrderModel.countDocuments(filter)
        ]);

        res.json({
            success: true,
            data: orders,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                total
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message || "服务器内部错误" });
    }
};

/**
 * 更新订单状态
 */
exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'paid', 'shipped', 'delivered'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: '无效的订单状态' });
        }

        const order = await OrderModel.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: '订单不存在' });
        }

        order.status = status;

        // 根据状态更新时间戳
        switch (status) {
            case 'paid':
                order.paidAt = new Date();
                break;
            case 'shipped':
                order.shippedAt = new Date();
                break;
            case 'delivered':
                order.deliveredAt = new Date();
                break;
        }

        await order.save();

        res.json({
            success: true,
            data: order,
            message: '订单状态更新成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};