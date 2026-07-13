const mongoose = require("mongoose");

const DusunSchema = new mongoose.Schema(
  {
    idDusun: {
      type: String,
      required: true,
    },
    // Nama Dusun (Contoh: "Dusun I", "Dusun Melati")
    nama_dusun: {
      type: String,
      required: true,
    },
    // Nama Kepala Dusun (Pak Kadus)
    kepala_dusun: {
      type: String,
      required: true,
    },
    // Jumlah RT (Opsional: untuk data statistik)
    jumlah_rt: {
      type: Number,
      default: 0,
    },
    // Keterangan / Wilayah (Opsional)
    keterangan: {
      type: String,
      default: "-",
    },
  },
  {
    // Opsi ini otomatis membuat field 'createdAt' dan 'updatedAt'
    // Jadi tidak perlu mendefinisikan manual seperti di schema Role sebelumnya
    timestamps: true,
  },
);

module.exports = mongoose.model("Dusun", DusunSchema);
