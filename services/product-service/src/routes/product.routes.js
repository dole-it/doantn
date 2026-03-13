const express = require("express");
const router = express.Router();
const {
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
} = require('../controllers/product.controller');

// GET ALL
router.get("/", getAllProducts);

// GET BY ID
router.get("/:id", getProductById);

// CREATE
router.post("/", createProduct);

// UPDATE
router.put("/:id", updateProduct);

// DELETE
router.delete("/:id", deleteProduct);

// EXPORT PRODUCT
router.post("/export", exportProduct);

// IMPORT PRODUCT
router.post("/import", importProduct);

// INVENTORY REPORT
router.get("/inventory/report", getInventoryReport);

// INVENTORY HISTORY
router.get("/inventory/history", getInventoryHistory);

// LOW STOCK ALERTS
router.get("/inventory/low-stock", getLowStockAlerts);

module.exports = router;