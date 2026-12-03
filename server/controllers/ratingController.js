const mongoose = require("mongoose");
const Rating = require("../models/Rating");
const LabourHiring = require("../models/LabourHiring");
const PurchaseTransaction = require("../models/PurchaseTransaction");
const AppError = require("../utils/AppError");
const {
  getUserRatingSummary,
  getAdminPlatformRatingStats,
} = require("../utils/ratingStats");

/**
 * POST /api/ratings
 * Submit a star-only (1-5) rating for a mutually completed Hiring or Purchase transaction.
 */
const submitRating = async (req, res, next) => {
  try {
    const reviewerId = req.user._id;
    const { transactionId, transactionType, rating, receiverId: clientReceiverId } = req.body;

    if (!transactionId || !mongoose.Types.ObjectId.isValid(transactionId)) {
      return next(new AppError("Valid transaction ID is required.", 400));
    }

    if (!["Hiring", "Purchase"].includes(transactionType)) {
      return next(new AppError("Transaction type must be Hiring or Purchase.", 400));
    }

    if (
      typeof rating === "boolean" ||
      rating === null ||
      rating === undefined ||
      rating === "" ||
      typeof rating === "object"
    ) {
      return next(new AppError("Rating must be an integer between 1 and 5.", 400));
    }

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return next(new AppError("Rating must be an integer between 1 and 5.", 400));
    }

    let receiverId = null;
    let reviewerRole = null;
    let receiverRole = null;

    if (transactionType === "Hiring") {
      const hiring = await LabourHiring.findById(transactionId);
      if (!hiring) {
        return next(new AppError("Hiring transaction not found.", 404));
      }

      if (
        hiring.status !== "Completed" ||
        !hiring.farmerConfirmedCompletion ||
        !hiring.labourConfirmedCompletion
      ) {
        return next(
          new AppError(
            "Ratings are enabled only after both participants confirm work completion.",
            400
          )
        );
      }

      if (String(hiring.farmerId) === String(reviewerId)) {
        reviewerRole = "farmer";
        receiverId = hiring.labourId;
        receiverRole = "labour";
      } else if (String(hiring.labourId) === String(reviewerId)) {
        reviewerRole = "labour";
        receiverId = hiring.farmerId;
        receiverRole = "farmer";
      } else {
        return next(new AppError("You cannot rate a hiring transaction you did not participate in.", 403));
      }
    } else {
      const purchase = await PurchaseTransaction.findById(transactionId);
      if (!purchase) {
        return next(new AppError("Purchase transaction not found.", 404));
      }

      if (
        purchase.status !== "Completed" ||
        !purchase.farmerConfirmedCompletion ||
        !purchase.dealerConfirmedCompletion
      ) {
        return next(
          new AppError(
            "Ratings are enabled only after both participants confirm purchase completion.",
            400
          )
        );
      }

      if (String(purchase.farmerId) === String(reviewerId)) {
        reviewerRole = "farmer";
        receiverId = purchase.dealerId;
        receiverRole = "dealer";
      } else if (String(purchase.dealerId) === String(reviewerId)) {
        reviewerRole = "dealer";
        receiverId = purchase.farmerId;
        receiverRole = "farmer";
      } else {
        return next(new AppError("You cannot rate a purchase transaction you did not participate in.", 403));
      }
    }

    if (String(receiverId) === String(reviewerId)) {
      return next(new AppError("You cannot rate yourself.", 400));
    }

    if (clientReceiverId && String(clientReceiverId) !== String(receiverId)) {
      return next(new AppError("Receiver does not match the transaction participant.", 400));
    }

    const existingRating = await Rating.findOne({
      reviewerId,
      transactionId,
      transactionType,
    });

    if (existingRating) {
      return next(new AppError("You have already submitted a rating for this transaction.", 409));
    }

    // Strictly persist star rating metadata only — zero review/comment text
    const createdRating = await Rating.create({
      reviewerId,
      receiverId,
      reviewerRole,
      receiverRole,
      transactionId,
      transactionType,
      rating: numericRating,
    });

    const receiverSummary = await getUserRatingSummary(receiverId);

    return res.status(201).json({
      success: true,
      message: "Rating submitted successfully.",
      data: {
        rating: createdRating,
        receiverSummary,
      },
    });
  } catch (err) {
    if (err?.code === 11000) {
      return next(new AppError("You have already submitted a rating for this transaction.", 409));
    }
    next(err);
  }
};

/**
 * GET /api/ratings/me/summary
 * Fetch authenticated user's average rating, total ratings, and 1-5 star distribution.
 */
const getMyRatingSummary = async (req, res, next) => {
  try {
    const summary = await getUserRatingSummary(req.user._id);
    return res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/ratings/user/:userId/summary
 * Fetch another user's average rating, total count, and star distribution.
 */
const getUserRatingSummaryHandler = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return next(new AppError("Invalid user ID.", 400));
    }

    const summary = await getUserRatingSummary(userId);
    return res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/ratings/eligible
 * List completed transactions where the authenticated user has NOT yet submitted a rating,
 * plus recently submitted ratings for UI updates.
 */
const getEligibleRatings = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [completedHirings, completedPurchases, existingRatings] = await Promise.all([
      LabourHiring.find({
        status: "Completed",
        farmerConfirmedCompletion: true,
        labourConfirmedCompletion: true,
        $or: [{ farmerId: userId }, { labourId: userId }],
      })
        .sort({ completedAt: -1 })
        .populate("requirementId", "title workType wagePerDay startDate")
        .populate("farmerId", "firstName lastName profilePicture")
        .populate("labourId", "firstName lastName profilePicture")
        .lean(),
      PurchaseTransaction.find({
        status: "Completed",
        farmerConfirmedCompletion: true,
        dealerConfirmedCompletion: true,
        $or: [{ farmerId: userId }, { dealerId: userId }],
      })
        .sort({ completedAt: -1 })
        .populate("farmerId", "firstName lastName profilePicture")
        .populate("dealerId", "firstName lastName dealerProfile profilePicture")
        .lean(),
      Rating.find({ reviewerId: userId }).select("transactionId transactionType rating createdAt").lean(),
    ]);

    const ratedLookup = {};
    for (const r of existingRatings) {
      ratedLookup[`${r.transactionType}:${String(r.transactionId)}`] = r;
    }

    const pendingRatings = [];
    const submittedRatings = [];

    for (const h of completedHirings) {
      const isFarmer = String(h.farmerId?._id || h.farmerId) === String(userId);
      const counterpart = isFarmer ? h.labourId : h.farmerId;
      const counterpartRole = isFarmer ? "labour" : "farmer";
      const existing = ratedLookup[`Hiring:${String(h._id)}`];

      const item = {
        transactionId: h._id,
        transactionType: "Hiring",
        title: h.requirementId?.title || h.requirementId?.workType || "Labour Hiring Work",
        subtitle: h.requirementId?.workType || "Agricultural Work",
        completedAt: h.completedAt || h.updatedAt,
        counterpart: counterpart
          ? {
              _id: counterpart._id,
              name: `${counterpart.firstName || ""} ${counterpart.lastName || ""}`.trim(),
              role: counterpartRole,
              profilePicture: counterpart.profilePicture || "",
            }
          : null,
        rating: existing ? existing.rating : null,
      };

      if (existing) {
        submittedRatings.push(item);
      } else if (item.counterpart) {
        pendingRatings.push(item);
      }
    }

    for (const p of completedPurchases) {
      const isFarmer = String(p.farmerId?._id || p.farmerId) === String(userId);
      const counterpart = isFarmer ? p.dealerId : p.farmerId;
      const counterpartRole = isFarmer ? "dealer" : "farmer";
      const existing = ratedLookup[`Purchase:${String(p._id)}`];

      const item = {
        transactionId: p._id,
        transactionType: "Purchase",
        title: `${p.crop} (${p.quantity} ${p.quantityUnit})`,
        subtitle: `₹${p.agreedPrice} ${p.priceUnit}`,
        completedAt: p.completedAt || p.updatedAt,
        counterpart: counterpart
          ? {
              _id: counterpart._id,
              name: `${counterpart.firstName || ""} ${counterpart.lastName || ""}`.trim(),
              role: counterpartRole,
              profilePicture: counterpart.profilePicture || "",
            }
          : null,
        rating: existing ? existing.rating : null,
      };

      if (existing) {
        submittedRatings.push(item);
      } else if (item.counterpart) {
        pendingRatings.push(item);
      }
    }

    pendingRatings.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    return res.status(200).json({
      success: true,
      data: {
        pendingRatings,
        submittedRatings,
        pendingCount: pendingRatings.length,
        submittedCount: submittedRatings.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/ratings/admin/stats (also mounted on /api/admin/ratings/stats)
 */
const getAdminRatingStatsHandler = async (req, res, next) => {
  try {
    const stats = await getAdminPlatformRatingStats();
    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  submitRating,
  getMyRatingSummary,
  getUserRatingSummaryHandler,
  getEligibleRatings,
  getAdminRatingStatsHandler,
};
