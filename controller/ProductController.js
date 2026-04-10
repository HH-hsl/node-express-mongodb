const ProductModel = require('../models/ProductModel')
const ReviewModel = require('../models/ReviewModel');

// Get all products
exports.getAllProducts = async (req, res) => {
    try {
        // 1. 参数获取与类型转换
        let { page = 1, limit = 10, category, search } = req.query;

        // 确保分页参数是正整数
        page = Math.max(1, parseInt(page)) || 1;
        limit = Math.max(1, Math.min(100, parseInt(limit))) || 10; // 限制每页最多100条

        // 2. 构建查询过滤条件
        const filter = {};
        if (category) filter.category = category;

        if (search) {
            // 简单的输入清洗，防止部分特殊字符破坏正则结构
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filter.$or = [
                { name: { $regex: escapedSearch, $options: 'i' } },
                { description: { $regex: escapedSearch, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        // 3. 并行查询
        const [products, total] = await Promise.all([
            ProductModel.find(filter)
                .limit(limit)
                .skip(skip)
                .sort({ createdAt: -1 }),
            ProductModel.countDocuments(filter)
        ]);

        // 4. 返回结果
        res.json({
            success: true,
            data: products,
            pagination: {
                current: page,
                pages: Math.ceil(total / limit),
                total
            }
        });
    } catch (error) {
        console.error("Get Products Error:", error); // 记录日志
        res.status(500).json({ message: "服务器内部错误" }); // 生产环境不建议直接返回 error.message
    }
};

// Get product details by ID
exports.getProductById = async (req, res) => {
    try {
        const product = await ProductModel.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: '商品不存在' });
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add a review for a product
exports.addReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const { productId } = req.params;

        // 创建评价
        const review = new ReviewModel({
            userId: req.user.userId,
            productId,
            rating,
            comment
        });

        await review.save();

        // 更新商品评分
        const reviews = await ReviewModel.find({ productId });
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

        await ProductModel.findByIdAndUpdate(productId, {
            'rating.average': avgRating,
            'rating.count': reviews.length
        });

        res.json({
            success: true,
            data: review
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * 创建新产品
 * @route POST /api/products
 * @access Private (需要管理员权限)
 */
exports.createProduct = async (req, res) => {
    try {
        const { productName, description, price, category, stock, images } = req.body;

        // 验证必填字段
        if (!productName || !description || !price || !category || !stock) {
            return res.status(400).json({ message: '请提供产品名称、描述、价格、分类和库存' });
        }

        // 创建新产品
        const product = new ProductModel({
            productName,
            description,
            price,
            category,
            stock: stock || 0,
            images: images || [],
            rating: {
                average: 0,
                count: 0
            }
        });

        // 保存产品到数据库
        const savedProduct = await product.save();

        res.status(201).json({
            success: true,
            message: '产品添加成功',
            data: savedProduct
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * 删除产品
 * @route DELETE /api/products/:id
 * @access Private (需要管理员权限)
 */
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        // 检查产品是否存在
        const product = await ProductModel.findById(id);
        if (!product) {
            return res.status(404).json({ message: '产品不存在' });
        }

        // 删除产品及其相关评论
        await Promise.all([
            ProductModel.findByIdAndDelete(id),
            ReviewModel.deleteMany({ productId: id })
        ]);

        res.json({
            success: true,
            message: '产品及其相关评论已成功删除'
        });
    } catch (error) {
        res.status(500).json({ message: "服务器内部错误" });
    }
};




