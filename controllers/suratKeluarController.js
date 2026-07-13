const {v4} = require("uuid");
const model = require("../models/SuratKeluar");
const {uploadToCloudinary, requestResponse} = require("../utils");

/* ================= CREATE ================= */
const create = async (req, res) => {
  try {
    console.log(req.body);
    const {
      TANGGAL_SURAT,
      TANGGAL_KELUAR,
      NO_SURAT,
      TUJUAN,
      PERIHAL,
      ISI_SURAT,
      JENIS_SURAT,
    } = req.body;

    const file = req.file;
    if (!file) {
      return res.status(400).json({
        ...requestResponse.incomplete_body,
        message: "File surat (PDF) wajib diunggah",
      });
    }

    if (
      !TANGGAL_SURAT ||
      !TANGGAL_KELUAR ||
      !NO_SURAT ||
      !TUJUAN ||
      !PERIHAL ||
      !JENIS_SURAT
    ) {
      return res.status(400).json({
        ...requestResponse.incomplete_body,
        message: "Data wajib tidak lengkap",
      });
    }

    const upload = await uploadToCloudinary(file.buffer, file.originalname);

    const payload = {
      IDSURATKELUAR: v4(),
      TANGGAL_SURAT: new Date(TANGGAL_SURAT),
      TANGGAL_KELUAR: new Date(TANGGAL_KELUAR),
      NO_SURAT: NO_SURAT,
      TUJUAN: TUJUAN,
      PERIHAL: PERIHAL,
      JENIS_SURAT: JENIS_SURAT,
      FILE_PATH: upload.secure_url,
      STATUS: "FINAL",
      ISI_SURAT: ISI_SURAT || "-",
      CREATED_AT: new Date(),
      UPDATED_AT: new Date(),
    };

    const data = await model.create(payload);
    res.json({...requestResponse.success, data});
  } catch (err) {
    console.error(err);
    res.json({...requestResponse.server_error});
  }
};

/* ================= GET ALL ================= */
const getAll = async (req, res) => {
  const data = await model.find().sort({CREATED_AT: -1});
  res.json({...requestResponse.success, data});
};

/* ================= GET BY ID ================= */
const getById = async (req, res) => {
  const data = await model.findOne({IDSURATKELUAR: req.params.id});
  res.json({...requestResponse.success, data});
};

/* ================= UPDATE ================= */
const updateOne = async (req, res) => {
  try {
    const {id} = req.params;

    // 1. Cek apakah data yang akan diupdate ada
    const existingData = await model.findOne({IDSURATKELUAR: id});
    console.log(existingData);
    if (!existingData) {
      return res.status(404).json({
        ...requestResponse.not_found,
        message: "Data surat keluar tidak ditemukan",
      });
    }

    // 2. Siapkan payload dari req.body
    let payload = {
      ...req.body,
      UPDATED_AT: new Date(),
    };

    // 3. Parsing tanggal (karena dari FormData biasanya terbaca string)
    if (req.body.TANGGAL_SURAT)
      payload.TANGGAL_SURAT = new Date(req.body.TANGGAL_SURAT);
    if (req.body.TANGGAL_KELUAR)
      payload.TANGGAL_KELUAR = new Date(req.body.TANGGAL_KELUAR);

    // 4. Proses File baru jika ada
    if (req.file) {
      console.log("File baru terdeteksi, mengunggah ke Cloudinary...");
      const upload = await uploadToCloudinary(
        req.file.buffer,
        req.file.originalname,
      );
      payload.FILE_PATH = upload.secure_url;
    }
    console.log(req.body);

    // 5. Update data di MongoDB
    const data = await model.findOneAndUpdate(
      {IDSURATKELUAR: id},
      {$set: payload},
      {new: true}, // Agar 'data' berisi hasil terbaru, bukan status update
    );

    res.json({...requestResponse.success, data});
  } catch (err) {
    console.error("Update Surat Keluar Error:", err);
    res.status(500).json({...requestResponse.server_error});
  }
};

/* ================= DELETE ================= */
const deleteOne = async (req, res) => {
  const data = await model.deleteOne({IDSURATKELUAR: req.params.id});
  res.json({...requestResponse.success, data});
};

module.exports = {
  create,
  getAll,
  getById,
  updateOne,
  deleteOne,
};
