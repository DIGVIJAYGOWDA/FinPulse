const express = require("express");
const auth = require("../middleware/auth");
const {
  register,
  login,
  getMe,
  updateProfile,
  updatePassword,
  logout,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", auth, logout);
router.get("/me", auth, getMe);
router.put("/profile", auth, updateProfile);
router.put("/password", auth, updatePassword);

module.exports = router;
