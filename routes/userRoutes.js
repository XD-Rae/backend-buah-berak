const express = require("express");
const router = express.Router();
const {
  changeName,
  changePassword,
  createUser,
  deleteUser,
  getUser,
  getUsers,
  updateUser,
} = require("../controllers/userController");
const {login, logout, refreshToken} = require("../controllers/authController");
// const upload = require("../middleware/uploadMiddleware");

router.route("/").get(getUsers).post(createUser);

router.route("/:id").get(getUser).put(updateUser).delete(deleteUser);

router.route("/login").post(login);
router.route("/refreshToken").post(refreshToken);
router.put("/:id/change-name", changeName);
router.put("/:id/change-password", changePassword);
router.route("/logout").get(getUsers).post(logout);

module.exports = router;
