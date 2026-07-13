const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema(
  {
    // DATA PELAPOR
    name: {
      type: String,
      required: [true, "Nama pelapor wajib diisi"],
      trim: true,
      minlength: [3, "Nama minimal 3 karakter"],
    },

    phone: {
      type: String,
      required: [true, "Nomor telepon wajib diisi"],
      trim: true,
    },

    dusun: {
      type: String,
      required: [true, "Dusun wajib diisi"],
      trim: true,
    },

    rt: {
      type: String,
      required: [true, "RT wajib diisi"],
      trim: true,
    },

    // DATA LAPORAN
    title: {
      type: String,
      required: [true, "Judul laporan wajib diisi"],
      trim: true,
      minlength: [5, "Judul laporan minimal 5 karakter"],
    },

    description: {
      type: String,
      required: [true, "Deskripsi laporan wajib diisi"],
      trim: true,
      minlength: [10, "Deskripsi minimal 10 karakter"],
    },

    tindak_lanjut: {
      type: String,
      default: "-",
    },

    keterangan_penyelesaian: {
      type: String,
      default: "-",
    },

    category: {
      type: String,
      required: [true, "Kategori wajib diisi"],
      enum: [
        "Infrastruktur",
        "Keamanan",
        "Kesehatan",
        "Kebersihan",
        "Sosial",
        "Bencana",
        "Lainnya",
      ],
      default: "Lainnya",
    },

    // DATA LOKASI
    location: {
      latitude: {type: Number},
      longitude: {type: Number},
      address: {type: String},
    },

    // 🔥 MULTI IMAGE
    images: {
      type: [String], // array of base64 / URL
      required: [true, "Minimal 1 foto laporan wajib diisi"],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: "Minimal harus ada 1 foto",
      },
    },

    imagesComplete: {
      type: [String],
      default: "-",
    },

    status: {
      type: String,
      enum: ["submitted", "Reading", "in_progress", "resolved", "rejected"],
      default: "submitted",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Report", ReportSchema);
