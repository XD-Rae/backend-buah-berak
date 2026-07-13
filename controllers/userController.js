const User = require("../models/users");
const bcrypt = require("bcrypt");
const {v4, validate: isUuid} = require("uuid");
const dusun = require("../models/dusun");

/* =========================
   @desc    Get all users
   @route   GET /api/users
   @access  Private
========================= */
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find(
      {},
      {
        _id: 0,
        IDUSER: 1,
        NAMA: 1,
        EMAIL: 1,
        CREATED_AT: 1,
        UPDATED_AT: 1,
        ROLE: 1,
      },
    );

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Get single user
   @route   GET /api/users/:id
   @access  Private
========================= */
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findOne(
      {IDUSER: req.params.id},
      {
        _id: 0,
        IDUSER: 1,
        NAMA: 1,
        EMAIL: 1,
        ROLE: 1,
      },
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Create new user
   @route   POST /api/users
   @access  Private
========================= */
exports.createUser = async (req, res, next) => {
  try {
    const {NAMA, EMAIL, ROLE} = req.body;
    console.log(req.body);

    let IDUSER = v4();

    const existingUser = await User.findOne({EMAIL});
    if (existingUser) {
      return res.status(422).json({
        success: false,
        error: "EMAIL TELAH TERDAFTAR",
      });
    }

    const hashedPassword = await bcrypt.hash("12345678", 10);

    const user = await User.create({
      IDUSER,
      NAMA,
      EMAIL,
      PASSWORD: hashedPassword,
      ROLE: ROLE,
    });

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

/* =========================
   @desc    Update user
   @route   PUT /api/users/:id
   @access  Private
========================= */
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findOneAndUpdate(
      {IDUSER: req.params.id},
      req.body,
      {new: true, runValidators: true},
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Delete user
   @route   DELETE /api/users/:id
   @access  Private
========================= */
exports.deleteUser = async (req, res, next) => {
  try {
    const idUser = req.params.id;

    // 1. Cari User dulu
    const user = await User.findOne({IDUSER: idUser});

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User tidak ditemukan",
      });
    }

    // 2. 🔥 CEK APAKAH USER INI MENJABAT SEBAGAI KEPALA DUSUN
    // Pastikan field 'kepala_dusun' atau 'idUser' sesuai dengan field di Model Dusun kamu
    // Asumsi: Di model Dusun ada field yang menyimpan IDUSER kepala dusun (misal: 'idKepala' atau 'kepala_dusun')

    // Contoh jika di Dusun menyimpan IDUSER di field 'kepala_dusun':
    const isKepalaDusun = await dusun.findOne({kepala_dusun: user.IDUSER});

    // Atau jika relasinya via IDUSER langsung:
    // const isKepalaDusun = await Dusun.findOne({ IDUSER: user.IDUSER });

    if (isKepalaDusun) {
      return res.status(400).json({
        success: false,
        error: `Gagal menghapus. User ini menjabat sebagai Kepala Dusun di "${isKepalaDusun.nama_dusun}". Harap ganti Kepala Dusun terlebih dahulu.`,
      });
    }

    // 3. Jika lolos pengecekan, baru hapus
    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: "User berhasil dihapus",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Change user name
   @route   PUT /api/users/:id/change-name
   @access  Private
========================= */
exports.changeName = async (req, res, next) => {
  try {
    const {newName} = req.body;

    if (!newName) {
      return res.status(400).json({
        success: false,
        error: "New name is required",
      });
    }

    const user = await User.findOneAndUpdate(
      {IDUSER: req.params.id},
      {$set: {NAMA: newName, UPDATED_AT: new Date()}},
      {new: true},
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Name updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Change user password
   @route   PUT /api/users/:id/change-password
   @access  Private
========================= */
exports.changePassword = async (req, res, next) => {
  try {
    const {oldPassword, newPassword} = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: "Old and new password are required",
      });
    }

    const user = await User.findOne({IDUSER: req.params.id});

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.PASSWORD);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Old password is incorrect",
      });
    }

    user.PASSWORD = await bcrypt.hash(newPassword, 10);
    user.UPDATED_AT = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    next(error);
  }
};
