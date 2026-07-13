const mongoose = require("mongoose");

// Schema Pendidikan (Education)
// Berdasarkan konteks data sebelumnya:
// degree -> Jenjang (ex: "SMA/SMK")
// institution -> Agama (ex: "Islam")
// year -> Jenis Kelamin (ex: "Laki-laki")
// field -> Tempat Tanggal Lahir (ex: "Kalianda, 04-05-1985")
const educationSchema = new mongoose.Schema({
  degree: {
    type: String,
    required: true,
  },
  institution: {
    type: String,
    required: true, // Berisi Agama
  },
  year: {
    type: String,
    required: true, // Berisi Jenis Kelamin
  },
  field: {
    type: String,
    required: true, // Berisi Tempat, Tanggal Lahir
  },
});

const AparaturSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    // NIK disimpan di field 'nidn' sesuai data
    nidn: {
      type: String,
      required: true,
      unique: true,
    },
    // Jabatan disimpan di field 'fields'
    fields: {
      type: [String],
      required: true,
    },
    position: {
      type: String,
      required: true,
      default: "Aparatur",
    },
    foto: {
      type: String,
      default: "", // Menyimpan string Base64
    },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please add a valid email",
      ],
    },

    // Menyimpan data Jenjang, Agama, JK, dan TTL
    education: [educationSchema],

    // Alamat disimpan di field 'courses' sesuai data
    courses: {
      type: [String],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Export model sebagai "Aparatur"
module.exports = mongoose.model("Aparatur", AparaturSchema);
