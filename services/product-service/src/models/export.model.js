const mongoose = require("mongoose");

const exportSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  reason: {
    type: String,
    enum: ["sale", "damage", "transfer", "other"],
    default: "sale"
  },
  notes: {
    type: String
  },
  exportedBy: {
    type: String,
    required: true
  },
  exportDate: {
    type: Date,
    default: Date.now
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

module.exports = mongoose.model("Export", exportSchema);