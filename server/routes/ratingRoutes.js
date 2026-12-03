const express = require("express");
const {
  submitRating,
  getMyRatingSummary,
  getUserRatingSummaryHandler,
  getEligibleRatings,
  getAdminRatingStatsHandler,
} = require("../controllers/ratingController");
const { authenticateUser } = require("../middleware/authenticate");
const { authorizeRoles } = require("../middleware/authorize");

const router = express.Router();

router.use(authenticateUser);

// Submit star-only rating (1-5) for completed transaction
router.post("/", authorizeRoles("farmer", "labour", "dealer"), submitRating);

// Logged-in user's average rating, count & star distribution
router.get("/me/summary", getMyRatingSummary);

// Any user's rating summary
router.get("/user/:userId/summary", getUserRatingSummaryHandler);

// Completed eligible transactions awaiting rating (+ submitted ratings)
router.get("/eligible", authorizeRoles("farmer", "labour", "dealer"), getEligibleRatings);

// Admin rating statistics
router.get("/admin/stats", authorizeRoles("admin"), getAdminRatingStatsHandler);

module.exports = router;
