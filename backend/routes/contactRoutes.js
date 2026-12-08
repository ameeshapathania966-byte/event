const express = require("express");

const {
  submitContact,
  getContacts,
} = require("../controllers/contactController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const router = express.Router();

// Public - Submit Contact Form
router.post("/", submitContact);

// Admin - View Messages
router.get("/", protect, admin, getContacts);

module.exports = router;