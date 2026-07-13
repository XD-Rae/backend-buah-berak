require("dotenv").config();
const User = require("../models/users");
const Dusun = require("../models/dusun");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

/* =========================
   @desc    Login user
   @route   POST /api/auth/login
   @access  Public
========================= */
exports.login = async (req, res, next) => {
  try {
    console.log(req.body);
    const {EMAIL, PASSWORD} = req.body;

    // Ambil data user
    const user = await User.findOne({EMAIL}, {_id: 0}).lean();

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "USER TIDAK TERDAFTAR",
      });
    }

    // Cek Password
    const passwordMatch = await bcrypt.compare(PASSWORD, user.PASSWORD);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        error: "PASSWORD ANDA SALAH",
      });
    }

    // 🔥 LOGIKA MENCARI DUSUN
    let idDusun = null;

    // Cek jika role adalah Kepala Dusun (sesuaikan string role-nya, misal "KDUS" atau "KDES")
    if (user.ROLE === "KDUS") {
      // Cari dusun berdasarkan IDUSER kepala dusun
      const dataDusun = await Dusun.findOne({kepala_dusun: user.IDUSER}).lean();
      console.log(dataDusun);

      if (dataDusun) {
        idDusun = dataDusun.idDusun; // Ambil field idDusun (UUID)
      }
    }

    // 🔥 Masukkan IDDUSUN ke Payload
    const payload = {
      IDUSER: user.IDUSER,
      NAME: user.NAMA,
      MAIL: user.EMAIL,
      ROLE: user.ROLE,
      IDDUSUN: idDusun, // Data tambahan (null jika bukan kadus)
    };

    console.log(payload);

    // Buat Token
    const accessToken = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
      expiresIn: "20s",
    });

    const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: "1d",
    });

    // Simpan Refresh Token di DB
    await User.updateOne(
      {IDUSER: user.IDUSER},
      {$set: {REFRESH_TOKEN: refreshToken}},
    );

    // Set Cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: "strict",
    });

    res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Refresh access token
   @route   GET /api/auth/refresh
   @access  Public
========================= */
exports.refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: "TOKEN TIDAK DITEMUKAN",
      });
    }

    const user = await User.findOne(
      {REFRESH_TOKEN: refreshToken},
      {_id: 0},
    ).lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "USER TIDAK DITEMUKAN",
      });
    }

    jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err) => {
      if (err) {
        return res.status(401).json({
          success: false,
          error: "REFRESH TOKEN TIDAK VALID",
        });
      }

      const payload = {
        IDUSER: user.IDUSER,
        NAME: user.NAME,
        MAIL: user.EMAIL,
        ROLE: user.ROLE,
      };

      const accessToken = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
        expiresIn: "20s",
      });

      res.status(200).json({
        success: true,
        accessToken,
      });
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Logout user
   @route   POST /api/auth/logout
   @access  Private
========================= */
exports.logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    console.log(req.cookies);

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: "TOKEN TIDAK DITEMUKAN",
      });
    }

    const user = await User.findOne({REFRESH_TOKEN: refreshToken});

    if (!user) {
      return res.status(200).json({
        success: true,
        message: "Already logged out",
      });
    }

    await User.updateOne({IDUSER: user.IDUSER}, {$set: {REFRESH_TOKEN: ""}});

    res.clearCookie("refreshToken");

    res.status(200).json({
      success: true,
      message: "Logout berhasil",
    });
  } catch (error) {
    next(error);
  }
};
