const Export = require('../models/export.model');

// Lấy tất cả lịch sử xuất kho
const getAllExports = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, productId, reason } = req.query;

    const query = {};
    if (productId) query.productId = productId;
    if (reason) query.reason = reason;

    const exports = await Export.find(query)
      .populate('productId', 'code name')
      .sort({ exportDate: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Export.countDocuments(query);

    res.json({
      success: true,
      data: exports,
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

// Lấy chi tiết một lần xuất kho
const getExportById = async (req, res, next) => {
  try {
    const exportRecord = await Export.findById(req.params.id)
      .populate('productId', 'code name price');

    if (!exportRecord) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bản ghi xuất kho'
      });
    }

    res.json({
      success: true,
      data: exportRecord
    });
  } catch (err) {
    next(err);
  }
};

// Tạo bản ghi xuất kho mới
const createExport = async (req, res, next) => {
  try {
    const exportRecord = new Export(req.body);
    const savedExport = await exportRecord.save();

    // Populate để trả về thông tin sản phẩm
    await savedExport.populate('productId', 'code name');

    res.status(201).json({
      success: true,
      data: savedExport
    });
  } catch (err) {
    next(err);
  }
};

// Cập nhật bản ghi xuất kho
const updateExport = async (req, res, next) => {
  try {
    const exportRecord = await Export.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
        timestamps: true
      }
    ).populate('productId', 'code name');

    if (!exportRecord) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bản ghi xuất kho để cập nhật'
      });
    }

    res.json({
      success: true,
      data: exportRecord
    });
  } catch (err) {
    next(err);
  }
};

// Xóa bản ghi xuất kho
const deleteExport = async (req, res, next) => {
  try {
    const exportRecord = await Export.findByIdAndDelete(req.params.id);

    if (!exportRecord) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy bản ghi xuất kho để xóa'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa bản ghi xuất kho thành công',
      data: { id: req.params.id }
    });
  } catch (err) {
    next(err);
  }
};

// Thống kê xuất kho theo sản phẩm
const getExportStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const matchStage = {};
    if (startDate || endDate) {
      matchStage.exportDate = {};
      if (startDate) matchStage.exportDate.$gte = new Date(startDate);
      if (endDate) matchStage.exportDate.$lte = new Date(endDate);
    }

    const stats = await Export.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$productId',
          totalQuantity: { $sum: '$quantity' },
          totalExports: { $sum: 1 },
          lastExport: { $max: '$exportDate' }
        }
      },
      {
        $lookup: {
          from: 'products', // Giả sử collection tên là 'products'
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          productId: '$_id',
          productCode: '$product.code',
          productName: '$product.name',
          totalQuantity: 1,
          totalExports: 1,
          lastExport: 1
        }
      },
      { $sort: { totalQuantity: -1 } }
    ]);

    res.json({
      success: true,
      data: stats
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllExports,
  getExportById,
  createExport,
  updateExport,
  deleteExport,
  getExportStats
};