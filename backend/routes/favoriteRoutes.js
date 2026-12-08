const express = require("express");

const {
  addFavorite,
  getMyFavorites,
  removeFavorite,
  checkFavorite,
} = require("../controllers/favoriteController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Add event to favorites
router.post("/:eventId", protect, addFavorite);

// Get logged-in user's favorites
router.get("/my", protect, getMyFavorites);

// Check favorite status
router.get("/:eventId", protect, checkFavorite);

// Remove event from favorites
router.delete("/:eventId", protect, removeFavorite);

module.exports = router;