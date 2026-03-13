const express = require("express");
const router = express.Router();

const {
  getAllExports,
  getExportById,
  createExport,
  updateExport,
  deleteExport,
  getExportStats
} = require('../controllers/export.controller');

// GET ALL EXPORTS
router.get("/", getAllExports);

// GET EXPORT BY ID
router.get("/:id", getExportById);

// CREATE EXPORT
router.post("/", createExport);

// UPDATE EXPORT
router.put("/:id", updateExport);

// DELETE EXPORT
router.delete("/:id", deleteExport);

// GET EXPORT STATISTICS
router.get("/stats/overview", getExportStats);

module.exports = router;