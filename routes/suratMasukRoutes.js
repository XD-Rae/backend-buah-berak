const express = require("express");
const router = express.Router();
const controller = require("../controllers/suratMasukController");
const {upload} = require("../utils/index");

// =======================
// SURAT MASUK (CRUD SAJA)
// =======================
router.post("/create", upload.single("file"), controller.create);
router.get("/get", controller.getAll);
router.get("/get/:id", controller.getById);
router.put("/edit/:id", upload.single("file"), controller.updateOne);
router.delete("/delete/:id", controller.deleteOne);
router.delete("/delete-all", controller.deleteAll);
router.get("/count", controller.getCount);

module.exports = router;
