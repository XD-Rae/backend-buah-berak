const Report = require("../models/report");
const {processImage} = require("../utils/imageProcessor");
const fs = require("fs");
const path = require("path");

// ===============================
// GET ALL REPORTS (WITH DUSUN DATA)
// ===============================
exports.getReports = async (req, res, next) => {
  try {
    const reports = await Report.aggregate([
      {
        $lookup: {
          from: "dusuns",
          localField: "dusun",
          foreignField: "idDusun", // Sesuaikan: 'idDusun' atau 'nama_dusun' tergantung apa yang disimpan
          as: "dusun_detail",
        },
      },
      {
        $unwind: {
          path: "$dusun_detail",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: {createdAt: -1},
      },
    ]);

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

exports.addTindakLanjut = async (req, res, next) => {
  try {
    const {tindak_lanjut} = req.body;
    const {id} = req.params;

    console.log(req.body);

    // 1. Validasi Input
    if (!tindak_lanjut || tindak_lanjut.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "Deskripsi tindak lanjut wajib diisi",
      });
    }

    // 2. Cari Report dan Update
    // Kita update field 'tindak_lanjut' DAN 'status' jadi 'in_progress'
    const report = await Report.findByIdAndUpdate(
      id,
      {
        tindak_lanjut: tindak_lanjut,
        status: "in_progress", // Sesuai permintaan: ubah status otomatis
      },
      {
        new: true, // Return data terbaru setelah update
        runValidators: true, // Pastikan validasi schema tetap jalan
      },
    );

    // 3. Cek apakah report ditemukan
    if (!report) {
      return res.status(404).json({
        success: false,
        error: "Laporan tidak ditemukan",
      });
    }

    // 4. Kirim Response Sukses
    res.status(200).json({
      success: true,
      message:
        "Tindak lanjut berhasil disimpan, status berubah menjadi In Progress",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// ===============================
// GET SINGLE REPORT (WITH DUSUN DATA)
// ===============================
exports.getReport = async (req, res, next) => {
  try {
    const mongoose = require("mongoose");
    const id = req.params.id;
    const matchQuery = mongoose.Types.ObjectId.isValid(id)
      ? {_id: new mongoose.Types.ObjectId(id)}
      : {_id: id};

    const report = await Report.aggregate([
      {$match: matchQuery},
      {
        $lookup: {
          from: "dusuns",
          localField: "dusun",
          foreignField: "idDusun",
          as: "dusun_detail",
        },
      },
      {
        $unwind: {
          path: "$dusun_detail",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);

    if (!report || report.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Report not found",
      });
    }

    res.status(200).json({
      success: true,
      data: report[0],
    });
  } catch (error) {
    next(error);
  }
};

// ===============================
// CREATE REPORT
// ===============================
exports.createReport = async (req, res, next) => {
  try {
    let reportData = req.body;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Minimal 1 foto wajib diupload",
      });
    }

    if (req.files.length > 5) {
      return res.status(400).json({
        success: false,
        error: "Maksimal 5 foto",
      });
    }

    const processedImages = [];

    for (const file of req.files) {
      const processed = await processImage(file.path, "reports");
      processedImages.push(processed);

      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    }

    reportData.images = processedImages;

    const newReport = await Report.create(reportData);

    res.status(201).json({
      success: true,
      data: newReport,
    });
  } catch (error) {
    next(error);
  }
};

// ===============================
// UPDATE REPORT (IMAGE & DATA)
// ===============================
// ===============================
// UPDATE REPORT (HANDLES IMAGES & IMAGES COMPLETE)
// ===============================
exports.updateReport = async (req, res, next) => {
  try {
    let report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: "Report not found",
      });
    }

    // 1. Ambil data text dari body
    let updateData = req.body;

    // 2. Handle File Uploads (Support images & imagesComplete)
    if (req.files) {
      // Normalisasi req.files menjadi array (jika pakai upload.fields, req.files adalah object)
      const files = Array.isArray(req.files)
        ? req.files
        : Object.values(req.files).flat();

      if (files.length > 0) {
        const newMainImages = [];
        const newCompleteImages = [];

        // Loop semua file yang masuk
        for (const file of files) {
          // Proses compress/resize gambar
          const processedFilename = await processImage(file.path, "reports");

          // Cek fieldname untuk menentukan masuk ke kolom mana
          if (file.fieldname === "images") {
            newMainImages.push(processedFilename);
          } else if (file.fieldname === "imagesComplete") {
            newCompleteImages.push(processedFilename);
          }

          // Hapus file asli (temp) setelah diproses
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        }

        // --- A. UPDATE MAIN IMAGES (Jika ada upload baru untuk 'images') ---
        if (newMainImages.length > 0) {
          // Hapus gambar lama dari folder
          if (report.images && report.images.length > 0) {
            report.images.forEach((img) => {
              const oldPath = path.join(__dirname, "../public/uploads", img);
              if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            });
          }
          // Masukkan ke updateData
          updateData.images = newMainImages;
        }

        // --- B. UPDATE IMAGES COMPLETE (Jika ada upload baru untuk 'imagesComplete') ---
        if (newCompleteImages.length > 0) {
          // Hapus gambar complete lama (jika ada, misal update ulang) dari folder
          if (
            report.imagesComplete &&
            report.imagesComplete.length > 0 &&
            report.imagesComplete[0] !== "-"
          ) {
            report.imagesComplete.forEach((img) => {
              const oldPath = path.join(__dirname, "../public/uploads", img);
              if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            });
          }
          // Masukkan ke updateData
          updateData.imagesComplete = newCompleteImages;
        }
      }
    }

    // 3. Update Database
    // Note: Jika status dikirim via formData (misal: "resolved"), akan otomatis terupdate di sini
    report = await Report.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Laporan berhasil diperbarui",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// ===============================
// 🔥 UPDATE REPORT STATUS (NEW)
// ===============================
exports.updateReportStatus = async (req, res, next) => {
  try {
    const {status} = req.body;

    // Validasi Status yang diperbolehkan
    const allowedStatuses = [
      "submitted",
      "Reading",
      "in_progress",
      "resolved",
      "rejected",
    ];

    if (!status) {
      return res.status(400).json({
        success: false,
        error: "Status wajib diisi",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Status tidak valid. Pilihan: ${allowedStatuses.join(", ")}`,
      });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {status: status},
      {new: true, runValidators: true},
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        error: "Report not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Status berhasil diubah menjadi ${status}`,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// ===============================
// DELETE REPORT
// ===============================
exports.deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: "Report not found",
      });
    }

    if (report.images && report.images.length > 0) {
      report.images.forEach((img) => {
        const imgPath = path.join(__dirname, "../public/uploads", img);
        if (fs.existsSync(imgPath)) {
          fs.unlinkSync(imgPath);
        }
      });
    }

    await report.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
