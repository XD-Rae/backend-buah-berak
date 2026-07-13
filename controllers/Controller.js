const Role = require("../models/roles");

/* =========================
   @desc    Get all roles
   @route   GET /api/roles
   @access  Private
========================= */
exports.getRoles = async (req, res, next) => {
  try {
    const roles = await Role.find(
      {},
      {
        _id: 0,
        IDROLE: 1,
        NAMA: 1,
        CREATED_AT: 1,
        UPDATED_AT: 1,
      }
    );

    res.status(200).json({
      success: true,
      count: roles.length,
      data: roles,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Get single role
   @route   GET /api/roles/:id
   @access  Private
========================= */
exports.getRole = async (req, res, next) => {
  try {
    const role = await Role.findOne(
      {IDROLE: req.params.id},
      {
        _id: 0,
        IDROLE: 1,
        NAMA: 1,
        CREATED_AT: 1,
        UPDATED_AT: 1,
      }
    );

    if (!role) {
      return res.status(404).json({
        success: false,
        error: "Role not found",
      });
    }

    res.status(200).json({
      success: true,
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Create new role
   @route   POST /api/roles
   @access  Private
========================= */
exports.createRole = async (req, res, next) => {
  try {
    const {IDROLE, NAMA} = req.body;

    if (!IDROLE || !NAMA) {
      return res.status(400).json({
        success: false,
        error: "IDROLE dan NAMA wajib diisi",
      });
    }

    const existingRole = await Role.findOne({IDROLE});
    if (existingRole) {
      return res.status(422).json({
        success: false,
        error: "IDROLE sudah terdaftar",
      });
    }

    const role = await Role.create({
      IDROLE,
      NAMA,
    });

    res.status(201).json({
      success: true,
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Update role
   @route   PUT /api/roles/:id
   @access  Private
========================= */
exports.updateRole = async (req, res, next) => {
  try {
    const role = await Role.findOneAndUpdate(
      {IDROLE: req.params.id},
      {
        ...req.body,
        UPDATED_AT: new Date(),
      },
      {new: true, runValidators: true}
    );

    if (!role) {
      return res.status(404).json({
        success: false,
        error: "Role not found",
      });
    }

    res.status(200).json({
      success: true,
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   @desc    Delete role
   @route   DELETE /api/roles/:id
   @access  Private
========================= */
exports.deleteRole = async (req, res, next) => {
  try {
    const role = await Role.findOne({IDROLE: req.params.id});

    if (!role) {
      return res.status(404).json({
        success: false,
        error: "Role not found",
      });
    }

    await role.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
