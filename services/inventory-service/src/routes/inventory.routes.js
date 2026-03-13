const express = require("express");
const router = express.Router();

const {
  getAllInventoryChecks,
  getInventoryCheckById,
  createInventoryCheck,
  updateInventoryCheck,
  deleteInventoryCheck,
  getInventoryStats
} = require('../controllers/inventory.controller');

// GET ALL INVENTORY CHECKS
router.get("/checks", getAllInventoryChecks);

// GET INVENTORY CHECK BY ID
router.get("/checks/:id", getInventoryCheckById);

// CREATE INVENTORY CHECK
router.post("/checks", createInventoryCheck);

// UPDATE INVENTORY CHECK
router.put("/checks/:id", updateInventoryCheck);

// DELETE INVENTORY CHECK
router.delete("/checks/:id", deleteInventoryCheck);

// GET INVENTORY STATISTICS
router.get("/stats", getInventoryStats);

module.exports = router;