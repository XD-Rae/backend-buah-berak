const pendudukModel = require("../models/Penduduk");

// Data Dusun ID
const listDusunId = [
  "1439fa0e-7c08-43d0-9d3c-add9abf4b902", // Dusun banget
  "26eed417-fee2-4546-93ab-8836955e56e7", // tes
  "fc4cd7dc-c3fd-4346-99a3-2ffcb020a775", // tes1
  "ad90b09c-7c0c-49d0-b628-a3fef4a7d979", // tes2
];

// Data Dummy Helper untuk Nama (Diperluas agar 600 data tidak gampang duplikat)
const firstNames = [
  // Lampung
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
  "Bahrul",
  "Rahmat",
  "Syahrial",
  "Marzuki",
  "Ahmad",
  // Sunda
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
  "Tatang",
  "Jajang",
  "Agus",
  "Oded",
  "Endang",
  "Cucu",
  "Engkus",
];

const middleNames = [
  "Kurnia",
  "Aris",
  "Budiman",
  "Akbar",
  "Mahendra",
  "Maulana",
  "Fauzi",
  "Rizky",
  "Setiawan",
  "Hidayat",
  "Nugraha",
  "Rahmat",
  "Pratama",
  "Laksana",
  "", // Dibiarkan empty string agar variasi ada yang 2 kata saja
];

const lastNames = [
  // Lampung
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
  "Abidin",
  "Sanjaya",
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
  "Sastrawan",
];

// Opsi Disesuaikan 100% dengan Value Dropdown UI Form
const listPenyakit = [
  "Sehat",
  "Sehat",
  "Sehat",
  "Sering sakit ringan",
  "Penyakit menahun ringan",
  "Penyakit kronis",
  "Penyakit kronis + disabilitas",
];

const listRumah = [
  "Permanen layak",
  "Permanen layak",
  "Permanen sederhana",
  "Permanen sederhana",
  "Semi permanen",
  "Semi permanen rusak",
  "Tidak layak huni",
];

const listAset = [
  "Mobil / tanah / aset besar",
  "Motor + perhiasan",
  "Motor layak",
  "Motor layak",
  "Punya 1 aset kecil (motor tua)",
  "Tidak punya aset",
  "Tidak punya aset",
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

const generateRandomName = () => {
  const first = getRandomElement(firstNames);
  const middle = getRandomElement(middleNames);
  const last = getRandomElement(lastNames);

  return middle ? `${first} ${middle} ${last}` : `${first} ${last}`;
};

// Fungsi Generate Data
const generateData = async () => {
  try {
    const pendudukData = [];
    const TOTAL_DATA = 600; // Disesuaikan menjadi 600 data

    for (let i = 0; i < TOTAL_DATA; i++) {
      pendudukData.push({
        nama: generateRandomName(),
        dusun: getRandomElement(listDusunId),
        gaji_pokok: getRandomGaji(),
        usia: getRandomNumber(18, 75), // Rentang usia produktif - lansia
        tanggungan: getRandomNumber(0, 6),
        penyakit: getRandomElement(listPenyakit),
        kondisi_rumah: getRandomElement(listRumah),
        aset: getRandomElement(listAset),
      });
    }

    console.log(`⏳ Sedang menyimpan ${TOTAL_DATA} data penduduk...`);
    await pendudukModel.insertMany(pendudukData);

    console.log(`✅ Berhasil generate ${TOTAL_DATA} data penduduk!`);
    process.exit();
  } catch (error) {
    console.error("❌ Gagal generate data:", error);
    process.exit(1);
  }
};

module.exports = generateData;
