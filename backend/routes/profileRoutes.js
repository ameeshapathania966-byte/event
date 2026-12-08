const express = require("express");

const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/profileController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Get Profile
router.get("/", protect, getProfile);

// Update Profile
router.put("/", protect, updateProfile);

// Change Password
router.put("/password", protect, changePassword);

module.exports = router;