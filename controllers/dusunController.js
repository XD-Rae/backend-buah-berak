const Dusun = require("../models/dusun"); // Sesuaikan path model Anda
const {v4: uuidv4} = require("uuid"); // Import UUID v4

/* =========================
   @desc    Get all dusun
   @route   GET /api/dusun
   @access  Private
========================= */
exports.getDusuns = async (req, res, next) => {
  try {
    const dusunList = await Dusun.aggregate([
      // 1. Join dengan collection users
      {
        $lookup: {
          from: "users", // Nama collection User di database (Mongoose biasanya otomatis menamakan 'users' lowercase plural)
          localField: "kepala_dusun", // Field di Dusun yang berisi string IDUSER
          foreignField: "IDUSER", // Field di User yang menjadi target
          as: "data_kepala_dusun", // Nama field sementara untuk menampung hasil join
        },
      },

      // 2. Unwind (Mengubah array menjadi object tunggal)
      {
        $unwind: {
          path: "$data_kepala_dusun",
          preserveNullAndEmptyArrays: true, // Penting: Agar Dusun tetap muncul meskipun Kepala Dusunnya tidak ditemukan/dihapus
        },
      },

      // 3. Project (Memilih field mana yang mau ditampilkan)
      {
        $project: {
          _id: 0, // Menyembunyikan ID internal Mongo (sesuai request awal)
          idDusun: 1,
          nama_dusun: 1,
          jumlah_rt: 1,
          keterangan: 1,
          createdAt: 1,
          updatedAt: 1,
          // Mengganti isi kepala_dusun dengan data user yang sudah di-join
          kepala_dusun: {
            $ifNull: [
              {
                // Ambil field spesifik dari user yang diinginkan
                _id: "$data_kepala_dusun._id",
                IDUSER: "$data_kepala_dusun.IDUSER",
                NAMA: "$data_kepala_dusun.NAMA",
                EMAIL: "$data_kepala_dusun.EMAIL",
                ROLE: "$data_kepala_dusun.ROLE",
              },
              "$kepala_dusun", // Fallback: Jika user tidak ketemu, tampilkan string ID aslinya
            ],
          },
        },
      },

      // 4. Sort (Opsional: Urutkan berdasarkan tanggal buat terbaru)
      {
        $sort: {createdAt: -1},
      },
    ]);

    res.status(200).json({
      success: true,
      count: dusunList.length,
      data: dusunList,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Get single dusun by idDusun
   @route   GET /api/dusun/:id
   @access  Private
========================= */
exports.getDusun = async (req, res, next) => {
  try {
    const dusunList = await Dusun.aggregate([
      // 1. Filter hanya untuk 1 dusun berdasarkan idDusun dari params
      {
        $match: {
          idDusun: req.params.id,
        },
      },

      // 2. Join dengan collection users
      {
        $lookup: {
          from: "users",
          localField: "kepala_dusun",
          foreignField: "IDUSER",
          as: "data_kepala_dusun",
        },
      },

      // 3. Unwind agar data user berbentuk object, bukan array
      {
        $unwind: {
          path: "$data_kepala_dusun",
          preserveNullAndEmptyArrays: true,
        },
      },

      // 4. Project field yang ingin ditampilkan
      {
        $project: {
          _id: 0,
          idDusun: 1,
          nama_dusun: 1,
          jumlah_rt: 1,
          keterangan: 1,
          createdAt: 1,
          updatedAt: 1,
          kepala_dusun: {
            $ifNull: [
              {
                _id: "$data_kepala_dusun._id",
                IDUSER: "$data_kepala_dusun.IDUSER",
                NAMA: "$data_kepala_dusun.NAMA",
                EMAIL: "$data_kepala_dusun.EMAIL",
                ROLE: "$data_kepala_dusun.ROLE",
              },
              "$kepala_dusun", // Fallback jika user tidak ditemukan
            ],
          },
        },
      },
    ]);

    // Jika array kosong, berarti data Dusun tidak ditemukan
    if (!dusunList || dusunList.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Data Dusun tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      data: dusunList[0], // Ambil elemen pertama karena hasil aggregate berupa array
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Create new dusun
   @route   POST /api/dusun
   @access  Private
========================= */
exports.createDusun = async (req, res, next) => {
  try {
    const {nama_dusun, kepala_dusun, jumlah_rt, keterangan} = req.body;

    // Validasi sederhana
    if (!nama_dusun || !kepala_dusun) {
      return res.status(400).json({
        success: false,
        error: "Nama Dusun dan Kepala Dusun wajib diisi",
      });
    }

    // Generate UUID untuk idDusun
    const newIdDusun = uuidv4();

    const dusun = await Dusun.create({
      idDusun: newIdDusun,
      nama_dusun,
      kepala_dusun,
      jumlah_rt: jumlah_rt || 0,
      keterangan: keterangan || "-",
    });

    res.status(201).json({
      success: true,
      data: dusun,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Update dusun
   @route   PUT /api/dusun/:id
   @access  Private
========================= */
exports.updateDusun = async (req, res, next) => {
  try {
    // Cari berdasarkan idDusun (bukan _id mongo)
    // Timestamps (updatedAt) otomatis dihandle oleh Mongoose karena opsi {timestamps: true} di Schema
    const dusun = await Dusun.findOneAndUpdate(
      {idDusun: req.params.id},
      req.body,
      {
        new: true, // Return data terbaru setelah update
        runValidators: true, // Jalankan validasi schema
        projection: {_id: 0}, // Sembunyikan _id di response
      },
    );

    if (!dusun) {
      return res.status(404).json({
        success: false,
        error: "Data Dusun tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      data: dusun,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Delete dusun
   @route   DELETE /api/dusun/:id
   @access  Private
========================= */
exports.deleteDusun = async (req, res, next) => {
  try {
    const dusun = await Dusun.findOne({idDusun: req.params.id});

    if (!dusun) {
      return res.status(404).json({
        success: false,
        error: "Data Dusun tidak ditemukan",
      });
    }

    await dusun.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
