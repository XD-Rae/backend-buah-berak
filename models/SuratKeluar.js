const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    IDSURATKELUAR: String,
    TANGGAL_SURAT: Date,
    TANGGAL_KELUAR: Date,
    NO_SURAT: String,
    TUJUAN: String,
    PERIHAL: String,
    ISI_SURAT: String,
    JENIS_SURAT: String,

    // File utama surat
    FILE_PATH: String,

    // Semua surat dianggap sudah disetujui / final
    STATUS: {
      type: String,
      default: "FINAL",
    },

    CREATED_AT: {
      type: Date,
      default: Date.now,
    },

    UPDATED_AT: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: "suratKeluar",
  }
);

module.exports = mongoose.model("suratKeluar", schema);
