const pendudukModel = require("../models/Penduduk");

// 3. Data Dusun ID (Dari request kamu)
const listDusunId = [
  "ad90b09c-7c0c-49d0-b628-a3fef4a7d979", // Dusun banget
  "fc4cd7dc-c3fd-4346-99a3-2ffcb020a775", // tes
  "26eed417-fee2-4546-93ab-8836955e56e7", // tes1
  "1439fa0e-7c08-43d0-9d3c-add9abf4b902", // tes2
];

// 4. Data Dummy Helper
const firstNames = [
  // Lampung (Nama umum yang sering dipakai orang Lampung)
  "Ali",
  "Zainal",
  "Rusdi",
  "Iwan",
  "Sarnubi",
  "Herman",
  "Yusuf",
  "Ridwan",
  "Sapri",
  "Johan",
  "Idrus",
  "Ishak",
  "Anuar",
  "Azwar",
  "Hamid",
  // Sunda (Nama harian)
  "Asep",
  "Cecep",
  "Dadang",
  "Ujang",
  "Maman",
  "Nana",
  "Yayat",
  "Ginanjar",
  "Deden",
  "Entis",
  "Koswara",
  "Aceng",
  "Sutisna",
  "Tatng",
  "Jajang",
];

const lastNames = [
  // Lampung (Vibe lokal tapi normal)
  "Ramadhan",
  "Saputra",
  "Pratama",
  "Zulkarnain",
  "Mega",
  "Putra",
  "Kusuma",
  "Gunawan",
  "Syah",
  "Firdaus",
  "Wijaya",
  "Yudha",
  "Perkasa",
  // Sunda
  "Suryana",
  "Mulyana",
  "Permana",
  "Hidayat",
  "Kusnadi",
  "Subagja",
  "Suherman",
  "Sunandar",
  "Wiguna",
  "Sudarjat",
  "Somantri",
  "Gumilar",
];

const listPenyakit = [
  "Sehat",
  "Sehat",
  "Sehat",
  "Sehat",
  "Asma",
  "Diabetes",
  "Hipertensi",
  "Jantung",
  "TBC",
  "Asam Urat",
  "Maag Kronis",
];
const listRumah = [
  "Mewah",
  "Layak Huni",
  "Layak Huni",
  "Layak Huni",
  "Sederhana",
  "Sederhana",
  "Semi Permanen",
  "Tidak Layak Huni",
];
const listAset = [
  "Mobil & Motor",
  "Mobil",
  "Motor",
  "Motor",
  "Motor",
  "Tanah",
  "Emas",
  "Ternak",
  "Tidak Ada",
  "Sepeda",
];

// Fungsi Random Helper
const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomNumber = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomGaji = () => {
  // Gaji antara 500rb sampai 10jt, kelipatan 50rb
  const min = 500000;
  const max = 10000000;
  return Math.floor(Math.random() * ((max - min) / 50000)) * 50000 + min;
};

// 5. Fungsi Generate Data
const generateData = async () => {
  try {
    const pendudukData = [];

    for (let i = 0; i < 50; i++) {
      const firstName = getRandomElement(firstNames);
      const lastName = getRandomElement(lastNames);

      pendudukData.push({
        nama: `${firstName} ${lastName}`,
        dusun: getRandomElement(listDusunId), // Random pilih 1 dari 4 dusun
        gaji_pokok: getRandomGaji(),
        usia: getRandomNumber(34, 60), // Usia 0 - 85 tahun
        tanggungan: getRandomNumber(0, 6), // Tanggungan 0 - 6 orang
        penyakit: getRandomElement(listPenyakit),
        kondisi_rumah: getRandomElement(listRumah),
        aset: getRandomElement(listAset),
      });
    }

    console.log(`⏳ Sedang menyimpan 600 data penduduk...`);
    await pendudukModel.insertMany(pendudukData);

    console.log("✅ Berhasil generate 600 data penduduk!");
    process.exit();
  } catch (error) {
    console.error("❌ Gagal generate data:", error);
    process.exit(1);
  }
};

module.exports = generateData;
