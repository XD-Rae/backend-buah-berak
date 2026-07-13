const express = require("express");
const {
  getAllPenduduk,
  createPenduduk,
  getPendudukById,
  updatePenduduk,
  deletePenduduk,
  importPendudukExcel,
} = require("../controllers/pendudukController"); // Sesuaikan path
const {uploadExcel} = require("../utils");
const {getSpkResult} = require("../controllers/BantuanController");

const router = express.Router();

router.get("/saw", getSpkResult);

router.post("/import", uploadExcel.single("file"), importPendudukExcel);

router.route("/").get(getAllPenduduk).post(createPenduduk);

router
  .route("/:id")
  .get(getPendudukById)
  .put(updatePenduduk)
  .delete(deletePenduduk);

module.exports = router;
