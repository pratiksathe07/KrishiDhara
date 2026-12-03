const mongoose = require("mongoose");
const LabourHiring = require("../models/LabourHiring");
const LabourRequirement = require("../models/LabourRequirement");
const Rating = require("../models/Rating");
const AppError = require("../utils/AppError");
const { getUsersRatingMap } = require("../utils/ratingStats");
const {
  resolveParticipantSide,
  applyInitiateCompletion,
  applyConfirmCompletion,
} = require("../utils/transactionCompletion");

const HIRING_COMPLETION_CONFIG = {
  partyAField: "farmerId",
  partyBField: "labourId",
  partyAConfirmField: "farmerConfirmedCompletion",
  partyBConfirmField: "labourConfirmedCompletion",
};

/**
 * POST /api/labour-hirings/apply
 * Labourer applies for a farmer's active labour requirement.
 */
const applyForRequirement = async (req, res, next) => {
  try {
    const labourId = req.user._id;
    const { requirementId } = req.body;

    if (!requirementId || !mongoose.Types.ObjectId.isValid(requirementId)) {
      return next(new AppError("Valid labour requirement ID is required.", 400));
    }

    const requirement = await LabourRequirement.findById(requirementId);
    if (!requirement) {
      return next(new AppError("Labour requirement not found.", 404));
    }

    if (requirement.status !== "active") {
      return next(new AppError("Cannot apply to an inactive, completed, or cancelled requirement.", 400));
    }

    if (String(requirement.farmerId) === String(labourId)) {
      return next(new AppError("You cannot apply to your own labour requirement.", 400));
    }

    const existing = await LabourHiring.findOne({
      requirementId,
      labourId,
      status: { $in: ["Pending", "Accepted", "Completed Pending Confirmation", "Completed"] },
    });

    if (existing) {
      return next(
        new AppError(
          `You already have an application (${existing.status}) for this job requirement.`,
          409
        )
      );
    }

    const hiring = await LabourHiring.create({
      requirementId,
      farmerId: requirement.farmerId,
      labourId,
      status: "Pending",
    });

    const populated = await LabourHiring.findById(hiring._id)
      .populate("requirementId", "title workType wagePerDay wageUnit startDate durationDays location status")
      .populate("farmerId", "firstName lastName mobile profilePicture farmerProfile")
      .populate("labourId", "firstName lastName mobile profilePicture labourProfile")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Application submitted! Waiting for farmer confirmation.",
      data: { hiring: populated },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/labour-hirings/my
 * Lists hiring records involving the authenticated Farmer or Labourer,
 * enriched with counterparty rating summary and whether current user already rated it.
 */
const getMyHirings = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status } = req.query;

    const filter =
      req.user.role === "farmer"
        ? { farmerId: userId }
        : req.user.role === "labour"
        ? { labourId: userId }
        : { $or: [{ farmerId: userId }, { labourId: userId }] };

    if (status && LabourHiring.STATUSES.includes(status)) {
      filter.status = status;
    }

    const hirings = await LabourHiring.find(filter)
      .sort({ updatedAt: -1 })
      .populate("requirementId", "title workType wagePerDay wageUnit startDate durationDays location status")
      .populate("farmerId", "firstName lastName mobile profilePicture farmerProfile")
      .populate("labourId", "firstName lastName mobile profilePicture labourProfile")
      .lean();

    const hiringIds = hirings.map((h) => h._id);
    const counterpartyIds = hirings.map((h) =>
      String(h.farmerId?._id || h.farmerId) === String(userId)
        ? h.labourId?._id || h.labourId
        : h.farmerId?._id || h.farmerId
    );

    const [myRatings, ratingMap] = await Promise.all([
      Rating.find({
        reviewerId: userId,
        transactionType: "Hiring",
        transactionId: { $in: hiringIds },
      })
        .select("transactionId rating createdAt")
        .lean(),
      getUsersRatingMap(counterpartyIds),
    ]);

    const myRatingByTx = {};
    for (const r of myRatings) {
      myRatingByTx[String(r.transactionId)] = r.rating;
    }

    const enriched = hirings.map((h) => {
      const txKey = String(h._id);
      const myGivenRating = myRatingByTx[txKey] || null;
      const farmerRating = ratingMap[String(h.farmerId?._id || h.farmerId)] || {
        averageRating: 0,
        totalRatings: 0,
      };
      const labourRating = ratingMap[String(h.labourId?._id || h.labourId)] || {
        averageRating: 0,
        totalRatings: 0,
      };

      return {
        ...h,
        hasRated: myGivenRating !== null,
        myRating: myGivenRating,
        farmerRatingSummary: farmerRating,
        labourRatingSummary: labourRating,
      };
    });

    return res.status(200).json({
      success: true,
      count: enriched.length,
      data: { hirings: enriched },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/labour-hirings/:id/respond
 * Farmer accepts or rejects a Pending application.
 */
const respondToHiring = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid hiring ID.", 400));
    }

    if (!["accept", "reject"].includes(action)) {
      return next(new AppError("Action must be accept or reject.", 400));
    }

    const hiring = await LabourHiring.findById(id);
    if (!hiring) {
      return next(new AppError("Hiring record not found.", 404));
    }

    if (String(hiring.farmerId) !== String(req.user._id)) {
      return next(new AppError("Only the farmer who posted this requirement can respond.", 403));
    }

    if (hiring.status !== "Pending") {
      return next(new AppError(`Cannot ${action} an application with status ${hiring.status}.`, 400));
    }

    hiring.status = action === "accept" ? "Accepted" : "Rejected";
    await hiring.save();

    return res.status(200).json({
      success: true,
      message: action === "accept" ? "Labour application accepted!" : "Application rejected.",
      data: { hiring },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/labour-hirings/:id/cancel
 * Participant cancels a Pending or Accepted hiring before completion.
 */
const cancelHiring = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid hiring ID.", 400));
    }

    const hiring = await LabourHiring.findById(id);
    if (!hiring) {
      return next(new AppError("Hiring record not found.", 404));
    }

    const side = resolveParticipantSide(hiring, req.user._id, "farmerId", "labourId");
    if (!side) {
      return next(new AppError("You are not a participant of this hiring.", 403));
    }

    if (!["Pending", "Accepted"].includes(hiring.status)) {
      return next(new AppError(`Cannot cancel a hiring with status ${hiring.status}.`, 400));
    }

    hiring.status = "Cancelled";
    await hiring.save();

    return res.status(200).json({
      success: true,
      message: "Hiring request cancelled.",
      data: { hiring },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/labour-hirings/:id/initiate-completion
 * Either Farmer or Labourer marks Accepted work as Completed Pending Confirmation.
 */
const initiateCompletion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid hiring ID.", 400));
    }

    const hiring = await LabourHiring.findById(id);
    if (!hiring) {
      return next(new AppError("Hiring record not found.", 404));
    }

    applyInitiateCompletion({
      doc: hiring,
      userId: req.user._id,
      ...HIRING_COMPLETION_CONFIG,
    });
    await hiring.save();

    return res.status(200).json({
      success: true,
      message: "Work marked completed. Waiting for confirmation from the other participant.",
      data: { hiring },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/labour-hirings/:id/confirm-completion
 * Second participant confirms completion -> status becomes Completed.
 */
const confirmCompletion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid hiring ID.", 400));
    }

    const hiring = await LabourHiring.findById(id);
    if (!hiring) {
      return next(new AppError("Hiring record not found.", 404));
    }

    applyConfirmCompletion({
      doc: hiring,
      userId: req.user._id,
      ...HIRING_COMPLETION_CONFIG,
    });
    await hiring.save();

    return res.status(200).json({
      success: true,
      message: "Work completion mutually confirmed! Both parties can now submit a rating.",
      data: { hiring },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  applyForRequirement,
  getMyHirings,
  respondToHiring,
  cancelHiring,
  initiateCompletion,
  confirmCompletion,
};
