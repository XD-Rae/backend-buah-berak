const Penduduk = require("../models/Penduduk"); // Pastikan nama file model sesuai
const xlsx = require("xlsx");

// @desc    Get all penduduk
// @route   GET /api/penduduk
// @access  Public
exports.getAllPenduduk = async (req, res, next) => {
  try {
    const dataPenduduk = await Penduduk.find();
    res.status(200).json({
      success: true,
      count: dataPenduduk.length,
      data: dataPenduduk,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single penduduk
// @route   GET /api/penduduk/:id
// @access  Public
exports.getPendudukById = async (req, res, next) => {
  try {
    const penduduk = await Penduduk.findById(req.params.id);
    if (!penduduk) {
      return res.status(404).json({
        success: false,
        error: "Data penduduk tidak ditemukan",
      });
    }
    res.status(200).json({
      success: true,
      data: penduduk,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new penduduk
// @route   POST /api/penduduk
// @access  Private
exports.createPenduduk = async (req, res, next) => {
  try {
    // Karena schema baru sangat sederhana (tidak ada foto/array),
    // kita bisa langsung menggunakan req.body
    const newPenduduk = await Penduduk.create(req.body);

    console.log(`Penduduk created: ${newPenduduk._id.toString()}`);

    res.status(201).json({
      success: true,
      data: newPenduduk,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update penduduk
// @route   PUT /api/penduduk/:id
// @access  Private
exports.updatePenduduk = async (req, res, next) => {
  try {
    let penduduk = await Penduduk.findById(req.params.id);
    if (!penduduk) {
      return res.status(404).json({
        success: false,
        error: "Data penduduk tidak ditemukan",
      });
    }

    // Langsung update dengan req.body
    penduduk = await Penduduk.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: penduduk,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete penduduk
// @route   DELETE /api/penduduk/:id
// @access  Private
exports.deletePenduduk = async (req, res, next) => {
  try {
    const penduduk = await Penduduk.findById(req.params.id);
    if (!penduduk) {
      return res.status(404).json({
        success: false,
        error: "Data penduduk tidak ditemukan",
      });
    }

    await penduduk.deleteOne();
    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Import data penduduk dari Excel
// @route   POST /api/penduduk/import
// @access  Private
exports.importPendudukExcel = async (req, res, next) => {
  try {
    console.log("tes");
    // 1. Validasi File
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "Silakan upload file Excel",
      });
    }

    // 2. Baca Buffer dari Memory (karena pakai memoryStorage)
    const workbook = xlsx.read(req.file.buffer, {type: "buffer"});

    // Ambil sheet pertama
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    // 3. Konversi ke JSON
    const rawData = xlsx.utils.sheet_to_json(sheet);

    // 4. Mapping Data (Header Excel -> Field Database)
    const formattedData = rawData.map((row) => ({
      nama: row["Nama"],
      gaji_pokok: row["Gaji Pokok"],
      usia: row["Usia Kepala Keluarga"],
      tanggungan: row["Jumlah Tanggungan"],
      penyakit: row["Penyakit"],
      kondisi_rumah: row["Kondisi Rumah"],
      aset: row["Kepemilikan Aset"],
    }));

    // 5. Validasi Data Kosong
    if (formattedData.length === 0) {
      return res.status(400).json({
        success: false,
        error: "File Excel kosong atau format header salah",
      });
    }

    // 6. Simpan ke Database
    const result = await Penduduk.insertMany(formattedData);

    res.status(201).json({
      success: true,
      count: result.length,
      message: "Data berhasil diimport",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
