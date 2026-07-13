require("dotenv").config();
const model = require("../models/SuratMasuk");
const {requestResponse, uploadToCloudinary} = require("../utils");
const {v4} = require("uuid");
const logger = require("../utils/logger");

let response;

/**
 * ===============================
 * CREATE SURAT MASUK
 * ===============================
 */
const create = async (req, res) => {
  try {
    console.log(req.body);
    const {
      TANGGAL_SURAT,
      TANGGAL_TERIMA,
      NO_SURAT,
      PENGIRIM,
      PERIHAL,
      JENIS_SURAT,
      KETERANGAN,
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
      !TANGGAL_TERIMA ||
      !NO_SURAT ||
      !PENGIRIM ||
      !PERIHAL ||
      !JENIS_SURAT
    ) {
      return res.status(400).json({
        ...requestResponse.incomplete_body,
        message: "Data wajib tidak lengkap",
      });
    }

    console.log("berhasil");
    const uploadResult = await uploadToCloudinary(
      file.buffer,
      file.originalname,
    );

    const payload = {
      IDSURATMASUK: v4(),
      TANGGAL_SURAT: new Date(TANGGAL_SURAT),
      TANGGAL_TERIMA: new Date(TANGGAL_TERIMA),
      NO_SURAT: NO_SURAT,
      PENGIRIM: PENGIRIM,
      PERIHAL: PERIHAL,
      JENIS_SURAT: JENIS_SURAT,
      FILE_PATH: uploadResult.secure_url,
      KETERANGAN: KETERANGAN || "-",
      CREATED_AT: new Date(),
      UPDATED_AT: new Date(),
    };
    // console.log("berhasil");
    console.log(payload);

    const result = await model.create(payload);

    response = {...requestResponse.success, data: result};
  } catch (error) {
    logger.error("", error);
    response = {...requestResponse.server_error};
  }

  res.json(response);
};

/**
 * ===============================
 * GET ALL SURAT MASUK
 * ===============================
 */
const getAll = async (req, res) => {
  try {
    const data = await model.find({}, {_id: 0}).sort({CREATED_AT: -1});
    response = {...requestResponse.success, data};
  } catch (error) {
    logger.error(error);
    response = {...requestResponse.server_error};
  }
  res.json(response);
};

/**
 * ===============================
 * GET SURAT MASUK BY ID
 * ===============================
 */
const getById = async (req, res) => {
  try {
    const data = await model.findOne({IDSURATMASUK: req.params.id}, {_id: 0});
    response = {...requestResponse.success, data};
  } catch (error) {
    logger.error(error);
    response = {...requestResponse.server_error};
  }
  res.json(response);
};

/**
 * ===============================
 * UPDATE SURAT MASUK
 * ===============================
 */
const updateOne = async (req, res) => {
  try {
    const {id} = req.params;
    // 1. Cari data lama terlebih dahulu untuk memastikan data ada
    const existingData = await model.findOne({IDSURATMASUK: id});
    if (!existingData) {
      return res.status(404).json({
        ...requestResponse.not_found,
        message: "Data surat tidak ditemukan",
      });
    }

    // 2. Siapkan payload dasar dari req.body
    let payload = {
      ...req.body,
      UPDATED_AT: new Date(),
    };

    // 3. Konversi tanggal jika ada dalam body (karena req.body mengirim string)
    if (req.body.TANGGAL_SURAT)
      payload.TANGGAL_SURAT = new Date(req.body.TANGGAL_SURAT);
    if (req.body.TANGGAL_TERIMA)
      payload.TANGGAL_TERIMA = new Date(req.body.TANGGAL_TERIMA);

    // 4. LOGIKA UPDATE FILE: Cek apakah ada file baru yang diunggah
    if (req.file) {
      console.log("Mengunggah file baru ke Cloudinary...");
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        req.file.originalname,
      );
      // Masukkan URL file baru ke payload
      payload.FILE_PATH = uploadResult.secure_url;
    }

    // 5. Eksekusi update ke database
    const result = await model.findOneAndUpdate(
      {IDSURATMASUK: id},
      {$set: payload},
      {new: true}, // Mengembalikan data yang sudah diupdate
    );

    response = {...requestResponse.success, data: result};
  } catch (error) {
    logger.error("Update Error: ", error);
    response = {...requestResponse.server_error};
  }
  res.json(response);
};

/**
 * ===============================
 * DELETE SURAT MASUK
 * ===============================
 */
const deleteOne = async (req, res) => {
  try {
    const data = await model.deleteOne({IDSURATMASUK: req.params.id});
    response = {...requestResponse.success, data};
  } catch (error) {
    logger.error(error);
    response = {...requestResponse.server_error};
  }
  res.json(response);
};

/**
 * ===============================
 * DELETE ALL (DEV ONLY)
 * ===============================
 */
const deleteAll = async (req, res) => {
  try {
    const data = await model.deleteMany({});
    response = {...requestResponse.success, data};
  } catch (error) {
    logger.error(error);
    response = {...requestResponse.server_error};
  }
  res.json(response);
};

/**
 * ===============================
 * COUNT
 * ===============================
 */
const getCount = async (req, res) => {
  try {
    const data = await model.countDocuments({});
    response = {...requestResponse.success, data};
  } catch (error) {
    logger.error(error);
    response = {...requestResponse.server_error};
  }
  res.json(response);
};

module.exports = {
  create,
  getAll,
  getById,
  updateOne,
  deleteOne,
  deleteAll,
  getCount,
};
