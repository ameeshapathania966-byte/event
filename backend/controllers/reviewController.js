const Review = require("../models/Review");
const Event = require("../models/Event");
const Registration = require("../models/Registration");


// ==========================================
// ADD REVIEW
// ==========================================

const addReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { eventId, rating, comment } = req.body;


    // Check required fields
    if (!eventId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "Event, rating and comment are required",
      });
    }


    // Validate rating
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }


    // Validate comment
    if (comment.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Review must be at least 5 characters",
      });
    }


    // Check event
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }


    // Check whether user registered for event
    const registration =
      await Registration.findOne({
        user: userId,
        event: eventId,
        status: "registered",
      });


    if (!registration) {
      return res.status(403).json({
        success: false,
        message:
          "You can review an event only after registering for it",
      });
    }


    // Check existing review
    const existingReview =
      await Review.findOne({
        user: userId,
        event: eventId,
      });


    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this event",
      });
    }


    // Create review
    const review = await Review.create({
      user: userId,
      event: eventId,
      rating: Number(rating),
      comment: comment.trim(),
      status: "approved",
    });


    // Populate user and event
    await review.populate([
      {
        path: "user",
        select: "name email role",
      },
      {
        path: "event",
        select: "title category",
      },
    ]);


    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review,
    });


  } catch (error) {

    console.error(
      "ADD REVIEW ERROR:",
      error
    );


    res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });

  }
};



// ==========================================
// GET APPROVED REVIEWS
// ==========================================

const getReviews = async (req, res) => {
  try {

    const reviews =
      await Review.find({
        status: "approved",
      })
        .populate(
          "user",
          "name role"
        )
        .populate(
          "event",
          "title category"
        )
        .sort({
          createdAt: -1,
        });


    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });


  } catch (error) {

    console.error(
      "GET REVIEWS ERROR:",
      error
    );


    res.status(500).json({
      success: false,
      message: "Failed to load reviews",
    });

  }
};



// ==========================================
// GET REVIEWS FOR ONE EVENT
// ==========================================

const getEventReviews = async (req, res) => {
  try {

    const { eventId } = req.params;


    const reviews =
      await Review.find({
        event: eventId,
        status: "approved",
      })
        .populate(
          "user",
          "name role"
        )
        .sort({
          createdAt: -1,
        });


    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });


  } catch (error) {

    console.error(
      "GET EVENT REVIEWS ERROR:",
      error
    );


    res.status(500).json({
      success: false,
      message: "Failed to load event reviews",
    });

  }
};



module.exports = {
  addReview,
  getReviews,
  getEventReviews,
};