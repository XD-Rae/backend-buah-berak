const express = require("express");
const router = express.Router();
const {
  getAllAparatur,
  getAparaturById,
  createAparatur,
  updateAparatur,
  deleteAparatur,
} = require("../controllers/aparaturController"); // Pastikan path file controller sudah sesuai
const upload = require("../middleware/uploadMiddleware");

router
  .route("/")
  .get(getAllAparatur)
  .post(upload.single("foto"), createAparatur);

router
  .route("/:id")
  .get(getAparaturById)
  .put(upload.single("foto"), updateAparatur)
  .delete(deleteAparatur);

module.exports = router;
