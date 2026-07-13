const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  nama: {
    type: String,
    required: true
  },
  deskripsi: {
    type: String,
    required: true
  },
  tanggal: {
    type: String,
    required: true
  },
  lokasi: {
    type: String,
    required: true
  },
  jenis: {
    type: String,
    required: true,
    validate: {
      validator: function (v) {
        // Izinkan semua jenis, termasuk custom, tapi jika termasuk enum, tetap valid
        const allowed = ['Seminar', 'Workshop', 'Konferensi', 'Pelatihan', 'Webinar', 'Kuliah Tamu', 'Kompetisi', 'Pengabdian', 'Lainnya'];
        return typeof v === 'string' && v.trim() !== '';
      },
      message: props => `Jenis kegiatan tidak valid.`
    }
  },
  
  foto: {
    type: String,
    default: 'default-event.webp'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Event', EventSchema);