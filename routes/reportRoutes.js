const express = require("express");
const router = express.Router();

const {
  getReports,
  getReport,
  createReport,
  updateReport,
  deleteReport,
  updateReportStatus,
  addTindakLanjut,
} = require("../controllers/reportController");

const upload = require("../middleware/uploadMiddleware");

// ===============================
// /api/reports
// ===============================
// Create Report tetap pakai array 'images' saja karena saat bikin awal belum ada bukti selesai
router.route("/").get(getReports).post(upload.array("images", 5), createReport);

router.put("/:id/status", updateReportStatus);
router.put("/:id/tindak-lanjut", addTindakLanjut);

// ===============================
// /api/reports/:id
// ===============================
router
  .route("/:id")
  .get(getReport)
  // 🔥 UPDATE DI SINI: Gunakan upload.fields agar bisa terima 'images' ATAU 'imagesComplete'
  .put(
    upload.fields([
      {name: "images", maxCount: 5}, // Untuk edit foto bukti awal
      {name: "imagesComplete", maxCount: 5}, // Untuk upload bukti penyelesaian (KDUS)
    ]),
    updateReport,
  )
  .delete(deleteReport);

module.exports = router;
