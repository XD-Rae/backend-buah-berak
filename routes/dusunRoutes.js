const express = require("express");
const router = express.Router();
// Pastikan path ini sesuai dengan lokasi file controller Anda
const dusunController = require("../controllers/dusunController");

// GET all dusun
router.get("/", dusunController.getDusuns);

// GET single dusun by idDusun (UUID)
router.get("/:id", dusunController.getDusun);

// POST create new dusun
router.post("/", dusunController.createDusun);

// PUT update dusun by idDusun
router.put("/:id", dusunController.updateDusun);

// DELETE dusun by idDusun
router.delete("/:id", dusunController.deleteDusun);

module.exports = router;
