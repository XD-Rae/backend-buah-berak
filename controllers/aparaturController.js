const Aparatur = require("../models/aparature");
const {processImage} = require("../utils/imageProcessor");
const fs = require("fs");
const path = require("path");

// @desc    Get all aparatur
// @route   GET /api/aparatur
// @access  Public
exports.getAllAparatur = async (req, res, next) => {
  try {
    const dataAparatur = await Aparatur.find();
    res.status(200).json({
      success: true,
      count: dataAparatur.length,
      data: dataAparatur,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single aparatur
// @route   GET /api/aparatur/:id
// @access  Public
exports.getAparaturById = async (req, res, next) => {
  try {
    const aparatur = await Aparatur.findById(req.params.id);
    if (!aparatur) {
      return res.status(404).json({
        success: false,
        error: "Aparatur tidak ditemukan",
      });
    }
    res.status(200).json({
      success: true,
      data: aparatur,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new aparatur
// @route   POST /api/aparatur
// @access  Private
exports.createAparatur = async (req, res, next) => {
  try {
    let inputData = req.body;

    // Parse JSON strings to objects/arrays if necessary
    inputData = parseJSONFields(inputData);

    // Handle profile photo upload (Base64 string or File)
    if (req.file) {
      const filePath = req.file.path;
      inputData.foto = await processImage(filePath);
    }

    const newAparatur = await Aparatur.create(inputData);

    console.log(`Aparatur created: ${newAparatur._id.toString()}`);

    res.status(201).json({
      success: true,
      data: newAparatur,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update aparatur
// @route   PUT /api/aparatur/:id
// @access  Private
exports.updateAparatur = async (req, res, next) => {
  try {
    let aparatur = await Aparatur.findById(req.params.id);
    if (!aparatur) {
      return res.status(404).json({
        success: false,
        error: "Aparatur tidak ditemukan",
      });
    }

    let updateData = req.body;

    // Parse JSON strings to objects/arrays if necessary
    updateData = parseJSONFields(updateData);

    // Handle profile photo upload
    if (req.file) {
      const filePath = req.file.path;
      updateData.foto = await processImage(filePath);
    }

    // Catatan: Logika pemrosesan gambar 'pengabdian' dihapus
    // karena field tersebut sudah dihilangkan dari Schema.

    aparatur = await Aparatur.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: aparatur,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete aparatur
// @route   DELETE /api/aparatur/:id
// @access  Private
exports.deleteAparatur = async (req, res, next) => {
  try {
    const aparatur = await Aparatur.findById(req.params.id);
    if (!aparatur) {
      return res.status(404).json({
        success: false,
        error: "Aparatur tidak ditemukan",
      });
    }

    await aparatur.deleteOne();
    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to safely parse JSON string fields
function parseJSONFields(data) {
  // Hanya parse field yang masih ada di Schema baru
  const fieldsToParse = ["education", "courses", "fields"];

  fieldsToParse.forEach((field) => {
    if (data[field] && typeof data[field] === "string") {
      try {
        data[field] = JSON.parse(data[field]);
      } catch (err) {
        // Jika gagal parse, biarkan apa adanya (mungkin sudah object/array atau error dari frontend)
        console.warn(`Warning: Could not parse JSON for field ${field}`);
      }
    }
  });
  return data;
}
