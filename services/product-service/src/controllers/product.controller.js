
const Product = require('../models/product.model'); // điều chỉnh đường dẫn nếu cần
const Export = require('../models/export.model'); // model cho xuất kho
const Import = require('../models/import.model'); // model cho nhập kho

// lấy tất cả sản phẩm
const getAllProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, minStock, status } = req.query;

    const query = {};

    // tìm kiếm theo mã hoặc tên (không phân biệt hoa thường)
    if (search) {
      query.$or = [
        { code: { $regex: search.trim(), $options: 'i' } },
        { name: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    if (status) {
      query.status = status;
    }

    if (minStock !== undefined) {
      query.stock = { $lte: Number(minStock) }; // cảnh báo tồn kho thấp
    }

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      data: products,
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

// lấy 1 sản phẩm theo id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (err) {
    next(err);
  }
};

// tạo sản phẩm
const createProduct = async (req, res, next) => {
  try {
    const product = new Product(req.body);
    const savedProduct = await product.save();

    res.status(201).json({
      success: true,
      data: savedProduct
    });
  } catch (err) {
    next(err);
  }
};

// cập nhật sản phẩm
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,              // trả về document sau khi update
        runValidators: true,    // chạy validation của schema
        timestamps: true        // tự động cập nhật updatedAt
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm để cập nhật'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (err) {
    next(err);
  }
};

// xóa sản phẩm theo id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm để xóa'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Xóa sản phẩm thành công',
      data: { id: req.params.id }
    });

  } catch (err) {
    next(err);
  }
};

// xuất kho sản phẩm
const exportProduct = async (req, res, next) => {
  try {
    const { productId, quantity, reason, notes, exportedBy } = req.body;

    // Kiểm tra sản phẩm tồn tại
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    // Kiểm tra tồn kho đủ
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Tồn kho không đủ để xuất'
      });
    }

    // Giảm stock
    product.stock -= quantity;
    await product.save();

    // Ghi lại lịch sử xuất kho
    const exportRecord = new Export({
      productId,
      quantity,
      reason,
      notes,
      exportedBy
    });
    await exportRecord.save();

    res.json({
      success: true,
      message: 'Xuất kho thành công',
      data: {
        product: {
          id: product._id,
          code: product.code,
          name: product.name,
          remainingStock: product.stock
        },
        export: exportRecord
      }
    });
  } catch (err) {
    next(err);
  }
};

// nhập kho sản phẩm
const importProduct = async (req, res, next) => {
  try {
    const { productId, quantity, supplier, unitPrice, notes, importedBy } = req.body;

    // Kiểm tra sản phẩm tồn tại
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sản phẩm'
      });
    }

    // Tính tổng giá
    const totalPrice = quantity * unitPrice;

    // Tăng stock
    product.stock += quantity;
    await product.save();

    // Ghi lại lịch sử nhập kho
    const importRecord = new Import({
      productId,
      quantity,
      supplier,
      unitPrice,
      totalPrice,
      notes,
      importedBy
    });
    await importRecord.save();

    res.json({
      success: true,
      message: 'Nhập kho thành công',
      data: {
        product: {
          id: product._id,
          code: product.code,
          name: product.name,
          newStock: product.stock
        },
        import: importRecord
      }
    });
  } catch (err) {
    next(err);
  }
};

// lấy báo cáo tồn kho
const getInventoryReport = async (req, res, next) => {
  try {
    const products = await Product.find({}, 'code name stock minStock maxStock price status');

    const report = products.map(product => ({
      id: product._id,
      code: product.code,
      name: product.name,
      stock: product.stock,
      minStock: product.minStock,
      maxStock: product.maxStock,
      price: product.price,
      status: product.status,
      stockStatus: product.stock <= product.minStock ? 'low' : product.stock >= product.maxStock ? 'high' : 'normal'
    }));

    res.json({
      success: true,
      data: report
    });
  } catch (err) {
    next(err);
  }
};

// lấy sản phẩm tồn kho thấp
const getLowStockAlerts = async (req, res, next) => {
  try {
    const lowStockProducts = await Product.find({
      stock: { $lte: { $ifNull: ['$minStock', 10] } },
      status: 'active'
    });

    res.json({
      success: true,
      data: lowStockProducts,
      count: lowStockProducts.length
    });
  } catch (err) {
    next(err);
  }
};

// lấy lịch sử nhập/xuất
const getInventoryHistory = async (req, res, next) => {
  try {
    const { productId, type, page = 1, limit = 20 } = req.query;

    let imports = [];
    let exports = [];

    if (!type || type === 'import') {
      const importQuery = productId ? { productId } : {};
      imports = await Import.find(importQuery)
        .populate('productId', 'code name')
        .sort({ importDate: -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));
    }

    if (!type || type === 'export') {
      const exportQuery = productId ? { productId } : {};
      exports = await Export.find(exportQuery)
        .populate('productId', 'code name')
        .sort({ exportDate: -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));
    }

    res.json({
      success: true,
      data: {
        imports,
        exports
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  exportProduct,
  importProduct,
  getInventoryReport,
  getInventoryHistory,
  getLowStockAlerts
};