const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    // User who submitted the review
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Event being reviewed
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    // Rating 1 to 5
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    // Review text
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 500,
    },

    // Review can later be managed by admin
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
    },
  },
  {
    timestamps: true,
  }
);


// Same user can review the same event only once
reviewSchema.index(
  { user: 1, event: 1 },
  { unique: true }
);


module.exports = mongoose.model(
  "Review",
  reviewSchema
);