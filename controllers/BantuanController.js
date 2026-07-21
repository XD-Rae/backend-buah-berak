const Penduduk = require("../models/Penduduk");

// --- 1. Definisi Bobot (W) ---
// Total harus 1.0 (100%)
const BOBOT = {
  gaji: 0.25, // 25% - Ekonomi faktor utama
  usia: 0.1, // 10%
  tanggungan: 0.2, // 20% - Banyak anak butuh banyak biaya
  penyakit: 0.15, // 15%
  kondisi_rumah: 0.2, // 20% - Indikator kemiskinan fisik
  aset: 0.1, // 10%
};

// --- 2. Helper Functions untuk Skoring (1-5) ---

// Kriteria 1: Gaji (Makin kecil makin prioritas -> Skor Tinggi)
const getSkorGaji = (gaji) => {
  if (gaji <= 500000) return 5;
  if (gaji <= 1000000) return 4;
  if (gaji <= 1500000) return 3;
  if (gaji <= 2500000) return 2;
  return 1; // > 2.5 Juta
};

// Kriteria 2: Usia (Makin tua makin prioritas)
const getSkorUsia = (usia) => {
  if (usia >= 65) return 5;
  if (usia >= 55) return 4;
  if (usia >= 45) return 3;
  if (usia >= 30) return 2;
  return 1; // < 30
};

// Kriteria 3: Tanggungan (Makin banyak makin prioritas)
const getSkorTanggungan = (jml) => {
  if (jml >= 5) return 5;
  if (jml === 4) return 4;
  if (jml === 3) return 3;
  if (jml === 2) return 2;
  return 1; // 0-1 orang
};

// Kriteria 4: Penyakit (Makin parah makin prioritas)
const getSkorPenyakit = (penyakit) => {
  const p = penyakit.toLowerCase();
  if (p.includes("disabilitas")) return 5; // "Penyakit kronis + disabilitas"
  if (p.includes("kronis")) return 4; // "Penyakit kronis"
  if (p.includes("menahun")) return 3; // "Penyakit menahun ringan"
  if (p.includes("sakit ringan")) return 2; // "Sering sakit ringan"
  return 1; // "Sehat"
};

// 2. Parser Kondisi Rumah
const getSkorRumah = (rumah) => {
  const r = rumah.toLowerCase();
  if (r.includes("tidak layak")) return 5; // "Tidak layak huni"
  if (r.includes("semi permanen rusak")) return 4; // "Semi permanen rusak"
  if (r.includes("semi permanen")) return 3; // "Semi permanen"
  if (r.includes("sederhana")) return 2; // "Permanen sederhana"
  return 1; // "Permanen layak"
};

// 3. Parser Aset
const getSkorAset = (aset) => {
  const a = aset.toLowerCase();
  if (a.includes("tidak punya")) return 5; // "Tidak punya aset"
  if (a.includes("kecil") || a.includes("tua")) return 4; // "Punya 1 aset kecil (motor tua)"
  if (a.includes("motor layak")) return 3; // "Motor layak"
  if (a.includes("perhiasan")) return 2; // "Motor + perhiasan"
  return 1; // "Mobil / tanah / aset besar"
};

// --- 3. Main Logic SAW ---

exports.getSpkResult = async (req, res, next) => {
  try {
    // A. Ambil semua data penduduk
    const pendudukList = await Penduduk.find().lean(); // .lean() agar jadi object JS biasa, lebih cepat
    console.log(pendudukList);

    if (pendudukList.length === 0) {
      return res.status(200).json({success: true, data: []});
    }

    // B. Konversi Data Mentah ke Matriks Keputusan (X) dengan Skor 1-5
    let matriksKeputusan = pendudukList.map((p) => {
      return {
        _id: p._id,
        nama: p.nama,
        // Raw Data (untuk display)
        raw: {
          dusun: p.dusun,
          gaji: p.gaji_pokok,
          usia: p.usia,
          tanggungan: p.tanggungan,
          penyakit: p.penyakit,
          rumah: p.kondisi_rumah,
          aset: p.aset,
        },
        // Skor Konversi (1-5)
        scores: {
          c1: getSkorGaji(p.gaji_pokok),
          c2: getSkorUsia(p.usia),
          c3: getSkorTanggungan(p.tanggungan),
          c4: getSkorPenyakit(p.penyakit),
          c5: getSkorRumah(p.kondisi_rumah),
          c6: getSkorAset(p.aset),
        },
      };
    });

    // C. Cari Nilai Max untuk setiap kolom (Karena semua dijadikan Benefit dalam skala prioritas)
    // Kenapa Benefit? Karena skor 5 = Paling Layak Bantuan. Kita ingin menormalisasi angka 5 menjadi 1.0.
    const maxScores = {
      c1: Math.max(...matriksKeputusan.map((o) => o.scores.c1)),
      c2: Math.max(...matriksKeputusan.map((o) => o.scores.c2)),
      c3: Math.max(...matriksKeputusan.map((o) => o.scores.c3)),
      c4: Math.max(...matriksKeputusan.map((o) => o.scores.c4)),
      c5: Math.max(...matriksKeputusan.map((o) => o.scores.c5)),
      c6: Math.max(...matriksKeputusan.map((o) => o.scores.c6)),
    };

    // D. Hitung Nilai Preferensi (V)
    // Rumus: V = Sum( (Score / MaxScore) * Bobot )
    const rankedResult = matriksKeputusan.map((item) => {
      // Normalisasi (R)
      const r1 = item.scores.c1 / maxScores.c1;
      const r2 = item.scores.c2 / maxScores.c2;
      const r3 = item.scores.c3 / maxScores.c3;
      const r4 = item.scores.c4 / maxScores.c4;
      const r5 = item.scores.c5 / maxScores.c5;
      const r6 = item.scores.c6 / maxScores.c6;

      // Hitung Final Score
      const finalScore =
        r1 * BOBOT.gaji +
        r2 * BOBOT.usia +
        r3 * BOBOT.tanggungan +
        r4 * BOBOT.penyakit +
        r5 * BOBOT.kondisi_rumah +
        r6 * BOBOT.aset;

      return {
        ...item,
        normalisasi: {r1, r2, r3, r4, r5, r6}, // Opsional: jika ingin debug
        finalScore: parseFloat(finalScore.toFixed(4)), // Ambil 4 desimal
      };
    });

    // E. Sorting dari Nilai Tertinggi ke Terendah
    rankedResult.sort((a, b) => b.finalScore - a.finalScore);

    // F. Tambahkan Ranking Index
    const finalOutput = rankedResult.map((item, index) => ({
      rank: index + 1,
      ...item,
    }));

    // console.log(finalOutput);

    res.status(200).json({
      success: true,
      count: finalOutput.length,
      data: finalOutput,
    });
  } catch (error) {
    next(error);
  }
};
