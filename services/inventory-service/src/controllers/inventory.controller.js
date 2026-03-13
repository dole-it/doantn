const InventoryCheck = require('../models/inventory.model');

// Lấy tất cả kiểm kê tồn kho
const getAllInventoryChecks = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, productId } = req.query;

    const query = {};
    if (status) query.status = status;
    if (productId) query.productId = productId;

    const checks = await InventoryCheck.find(query)
      .populate('productId', 'code name')
      .sort({ checkDate: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await InventoryCheck.countDocuments(query);

    res.json({
      success: true,
      data: checks,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
};

// Lấy chi tiết một lần kiểm kê
const getInventoryCheckById = async (req, res, next) => {
  try {
    const check = await InventoryCheck.findById(req.params.id)
      .populate('productId', 'code name price stock');

    if (!check) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bản ghi kiểm kê'
      });
    }

    res.json({
      success: true,
      data: check
    });
  } catch (err) {
    next(err);
  }
};

// Tạo bản ghi kiểm kê mới
const createInventoryCheck = async (req, res, next) => {
  try {
    const { productId, expectedStock, actualStock, reason, notes, checkedBy } = req.body;

    const difference = actualStock - expectedStock;

    const check = new InventoryCheck({
      productId,
      expectedStock,
      actualStock,
      difference,
      reason,
      notes,
      checkedBy,
      status: difference === 0 ? 'completed' : 'discrepancy'
    });

    const savedCheck = await check.save();
    await savedCheck.populate('productId', 'code name');

    res.status(201).json({
      success: true,
      data: savedCheck
    });
  } catch (err) {
    next(err);
  }
};

// Cập nhật bản ghi kiểm kê
const updateInventoryCheck = async (req, res, next) => {
  try {
    const check = await InventoryCheck.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
        timestamps: true
      }
    ).populate('productId', 'code name');

    if (!check) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bản ghi kiểm kê để cập nhật'
      });
    }

    res.json({
      success: true,
      data: check
    });
  } catch (err) {
    next(err);
  }
};

// Xóa bản ghi kiểm kê
const deleteInventoryCheck = async (req, res, next) => {
  try {
    const check = await InventoryCheck.findByIdAndDelete(req.params.id);

    if (!check) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bản ghi kiểm kê để xóa'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa bản ghi kiểm kê thành công',
      data: { id: req.params.id }
    });
  } catch (err) {
    next(err);
  }
};

// Thống kê kiểm kê
const getInventoryStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const matchStage = {};
    if (startDate || endDate) {
      matchStage.checkDate = {};
      if (startDate) matchStage.checkDate.$gte = new Date(startDate);
      if (endDate) matchStage.checkDate.$lte = new Date(endDate);
    }

    const stats = await InventoryCheck.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalChecks: { $sum: 1 },
          totalDiscrepancies: {
            $sum: { $cond: [{ $ne: ['$difference', 0] }, 1, 0] }
          },
          totalDifference: { $sum: '$difference' },
          avgDifference: { $avg: '$difference' }
        }
      }
    ]);

    const recentChecks = await InventoryCheck.find(matchStage)
      .populate('productId', 'code name')
      .sort({ checkDate: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        summary: stats[0] || {
          totalChecks: 0,
          totalDiscrepancies: 0,
          totalDifference: 0,
          avgDifference: 0
        },
        recentChecks
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllInventoryChecks,
  getInventoryCheckById,
  createInventoryCheck,
  updateInventoryCheck,
  deleteInventoryCheck,
  getInventoryStats
};