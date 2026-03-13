const mongoose = require("mongoose");

const inventoryCheckSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  expectedStock: {
    type: Number,
    required: true,
    min: 0
  },
  actualStock: {
    type: Number,
    required: true,
    min: 0
  },
  difference: {
    type: Number,
    required: true // actualStock - expectedStock
  },
  reason: {
    type: String,
    enum: ["damage", "theft", "counting_error", "supplier_issue", "other"],
    default: "other"
  },
  notes: {
    type: String
  },
  checkedBy: {
    type: String,
    required: true
  },
  checkDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ["pending", "completed", "discrepancy"],
    default: "pending"
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("InventoryCheck", inventoryCheckSchema);