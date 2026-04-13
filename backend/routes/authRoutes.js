const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  registerUser,
  loginUser
} = require("../controllers/authController");

const User = require("../models/User");

// PROFILE
router.get("/profile", auth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

// REGISTER
router.post("/register", registerUser);

// LOGIN ✅ USE CONTROLLER
router.post("/login", loginUser);

module.exports = router;