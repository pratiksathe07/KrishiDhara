const mongoose = require("mongoose");

const TRANSACTION_TYPES = ["Hiring", "Purchase"];
const RATER_ROLES = ["farmer", "labour", "dealer"];

/**
 * Star-only Rating Schema (1-5 stars integer only).
 * Strictly no written review, feedback, or comment fields are stored.
 */
const ratingSchema = new mongoose.Schema(
  {
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Reviewer ID is required."],
      index: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Receiver ID is required."],
      index: true,
    },
    reviewerRole: {
      type: String,
      enum: {
        values: RATER_ROLES,
        message: "Invalid reviewer role.",
      },
      required: [true, "Reviewer role is required."],
    },
    receiverRole: {
      type: String,
      enum: {
        values: RATER_ROLES,
        message: "Invalid receiver role.",
      },
      required: [true, "Receiver role is required."],
      index: true,
    },
    transactionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Transaction ID is required."],
      index: true,
    },
    transactionType: {
      type: String,
      enum: {
        values: TRANSACTION_TYPES,
        message: "Transaction type must be Hiring or Purchase.",
      },
      required: [true, "Transaction type is required."],
    },
    rating: {
      type: Number,
      required: [true, "Star rating (1 to 5) is required."],
      min: [1, "Rating must be at least 1 star."],
      max: [5, "Rating cannot exceed 5 stars."],
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole integer between 1 and 5.",
      },
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate ratings by the same reviewer on the same transaction
ratingSchema.index(
  { reviewerId: 1, transactionId: 1, transactionType: 1 },
  { unique: true }
);
ratingSchema.index({ receiverId: 1, createdAt: -1 });
ratingSchema.index({ receiverRole: 1, rating: 1 });
ratingSchema.index({ rating: 1, createdAt: -1 });

const Rating = mongoose.model("Rating", ratingSchema);
Rating.TRANSACTION_TYPES = TRANSACTION_TYPES;

module.exports = Rating;
