const express = require("express");

const {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
  getEventSeats,
} = require("../controllers/registrationController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Register for Event
router.post("/event/:eventId", protect, registerForEvent);

// My Registrations
router.get("/my", protect, getMyRegistrations);

// Event Seats
router.get("/event/:eventId/seats", getEventSeats);

// Cancel Registration
router.put("/:registrationId/cancel", protect, cancelRegistration);

module.exports = router;