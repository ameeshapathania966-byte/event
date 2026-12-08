const express = require("express");

const {
  addReview,
  getReviews,
  getEventReviews,
} = require("../controllers/reviewController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


// Get all approved reviews
router.get("/", getReviews);


// Add review
// User must be logged in
router.post("/", protect, addReview);


// Get reviews for a particular event
router.get("/event/:eventId", getEventReviews);


module.exports = router;