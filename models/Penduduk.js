const mongoose = require("mongoose");

const PendudukSchema = new mongoose.Schema(
  {
    // 1. Nama
    nama: {
      type: String,
      required: true,
    },
    // 🔥 2. Data Dusun (Menyimpan idDusun)
    dusun: {
      type: String,
      required: true,
      // Field ini akan berisi string UUID dari idDusun
    },
    // 2. Gaji Pokok (Angka)
    gaji_pokok: {
      type: Number,
      required: true,
    },
    // 3. Usia (Angka)
    usia: {
      type: Number,
      required: true,
    },
    // 4. Tanggungan (Angka)
    tanggungan: {
      type: Number,
      required: true,
    },
    // 5. Penyakit (Teks: "Kronis", "Sehat", dll)
    penyakit: {
      type: String,
      required: true,
    },
    // 6. Kondisi Rumah (Teks: "Semi permanen", "Layak", dll)
    kondisi_rumah: {
      type: String,
      required: true,
    },
    // 7. Aset (Teks: "Motor", "Mobil", dll)
    aset: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true, // Tetap menambahkan createdAt dan updatedAt otomatis
  },
);

module.exports = mongoose.model("Penduduk", PendudukSchema);
