const AddressModel = require('../models/AddressModel');

// 获取地址列表
exports.getAddresses = async (req, res) => {
    try {
        const addresses = await AddressModel.find({ userId: req.user.userId })
            .sort({ isDefault: -1, createdAt: -1 }); // 默认地址排在前面

        res.json({
            success: true,
            message: '获取全部地址成功',
            data: addresses
        });
    } catch (error) {
        res.json({ code: '1001', message: '获取地址失败' });
    }
};

// 根据ID获取地址详情
exports.getAddressById = async (req, res) => {
    try {
        const { addressId } = req.params;

        const address = await AddressModel.findOne({
            _id: addressId,
            userId: req.user.userId
        });

        if (!address) {
            return res.status(404).json({ message: '地址不存在' });
        }

        res.json({
            success: true,
            message: '获取地址成功',
            data: { address }
        });
    } catch (error) {
        res.json({ code: '1001', message: '获取地址失败' });
    }
};

// 创建地址
exports.createAddress = async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        // 如果设置为默认地址，先取消其他默认地址
        if (req.body.isDefault) {
            await AddressModel.updateMany(
                { userId: req.user.userId, isDefault: true },
                { isDefault: false }
            );
        }

        const newAddress = new AddressModel({
            name,
            phone,
            address,
            userId: req.user.userId,
            isDefault: req.body.isDefault || false
        });

        await newAddress.save();

        res.json({
            success: true,
            data: newAddress,
            message: '地址添加成功'
        });
    } catch (error) {
        res.status(500).json({ code: '1002', message: '地址添加失败' });
    }
};

// 更新地址
exports.updateAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        const { name, phone, address, isDefault } = req.body;

        const addressDoc = await AddressModel.findOne({
            _id: addressId,
            userId: req.user.userId
        });

        if (!addressDoc) {
            return res.status(404).json({ message: '地址不存在' });
        }

        // 如果设置为默认地址，先取消其他默认地址
        if (isDefault) {
            await AddressModel.updateMany(
                { userId: req.user.userId, isDefault: true },
                { isDefault: false }
            );
        }

        addressDoc.name = name || addressDoc.name;
        addressDoc.phone = phone || addressDoc.phone;
        addressDoc.address = address || addressDoc.address;
        addressDoc.isDefault = isDefault !== undefined ? isDefault : addressDoc.isDefault;

        await addressDoc.save();

        res.json({
            success: true,
            data: addressDoc,
            message: '地址更新成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 删除地址
exports.deleteAddress = async (req, res) => {
    try {
        const { addressId } = req.params;

        const address = await AddressModel.findOne({
            _id: addressId,
            userId: req.user.userId
        });

        if (!address) {
            return res.status(404).json({ message: '地址不存在' });
        }

        await AddressModel.findByIdAndDelete(addressId);

        res.json({
            success: true,
            message: '地址删除成功'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 设置默认地址
exports.setDefaultAddress = async (req, res) => {
    try {
        const { addressId } = req.params;

        // 先取消当前用户的其他默认地址
        await AddressModel.updateMany(
            { userId: req.user.userId, isDefault: true },
            { isDefault: false }
        );

        // 设置新默认地址
        const address = await AddressModel.findOneAndUpdate(
            { _id: addressId, userId: req.user.userId },
            { isDefault: true },
            { new: true }
        );

        if (!address) {
            return res.status(404).json({ message: '地址不存在' });
        }

        res.json({
            success: true,
            data: address,
            message: '默认地址设置成功'
        });
    } catch (error) {
        res.json({ code: '1005', success: false, message: '默认地址设置失败' });
    }
};