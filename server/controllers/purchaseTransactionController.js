const mongoose = require("mongoose");
const PurchaseTransaction = require("../models/PurchaseTransaction");
const PurchaseRequirement = require("../models/PurchaseRequirement");
const Rating = require("../models/Rating");
const AppError = require("../utils/AppError");
const { getUsersRatingMap } = require("../utils/ratingStats");
const {
  resolveParticipantSide,
  applyInitiateCompletion,
  applyConfirmCompletion,
} = require("../utils/transactionCompletion");

const PURCHASE_COMPLETION_CONFIG = {
  partyAField: "dealerId",
  partyBField: "farmerId",
  partyAConfirmField: "dealerConfirmedCompletion",
  partyBConfirmField: "farmerConfirmedCompletion",
};

/**
 * POST /api/purchase-transactions
 * Farmer expresses interest / requests a purchase transaction on a Dealer's crop requirement.
 * Viewing or contacting a dealer does NOT create a transaction — only this explicit action does.
 */
const createPurchaseTransaction = async (req, res, next) => {
  try {
    const farmerId = req.user._id;
    const { requirementId, quantity } = req.body;

    if (!requirementId || !mongoose.Types.ObjectId.isValid(requirementId)) {
      return next(new AppError("Valid crop requirement ID is required.", 400));
    }

    const requirement = await PurchaseRequirement.findById(requirementId).populate(
      "dealerId",
      "status role"
    );
    if (!requirement || requirement.status !== "active") {
      return next(new AppError("Active crop purchase requirement not found.", 404));
    }

    if (!requirement.dealerId || requirement.dealerId.status !== "active") {
      return next(new AppError("This dealer is currently inactive.", 400));
    }

    if (String(requirement.dealerId._id) === String(farmerId)) {
      return next(new AppError("You cannot initiate a purchase transaction with yourself.", 400));
    }

    const existing = await PurchaseTransaction.findOne({
      requirementId,
      farmerId,
      status: { $in: ["Pending", "Accepted", "Completed Pending Confirmation"] },
    });

    if (existing) {
      return next(
        new AppError(
          `You already have an active purchase transaction (${existing.status}) for this crop requirement.`,
          409
        )
      );
    }

    const resolvedQty =
      quantity !== undefined && Number(quantity) > 0
        ? Number(quantity)
        : requirement.quantity;

    const transaction = await PurchaseTransaction.create({
      requirementId,
      dealerId: requirement.dealerId._id,
      farmerId,
      crop: requirement.crop,
      quantity: resolvedQty,
      quantityUnit: requirement.quantityUnit,
      agreedPrice: requirement.expectedPrice,
      priceUnit: requirement.priceUnit,
      status: "Pending",
    });

    const populated = await PurchaseTransaction.findById(transaction._id)
      .populate("dealerId", "firstName lastName mobile email address dealerProfile profilePicture")
      .populate("farmerId", "firstName lastName mobile email farmerProfile profilePicture")
      .populate("requirementId", "crop quantity quantityUnit expectedPrice priceUnit deliveryLocation")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Purchase request sent to dealer! Wait for dealer acceptance.",
      data: { transaction: populated },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/purchase-transactions/my
 * Lists purchase transactions for the authenticated Farmer or Dealer,
 * enriched with counterparty ratings and whether current user already rated it.
 */
const getMyPurchaseTransactions = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status } = req.query;

    const filter =
      req.user.role === "dealer"
        ? { dealerId: userId }
        : req.user.role === "farmer"
        ? { farmerId: userId }
        : { $or: [{ dealerId: userId }, { farmerId: userId }] };

    if (status && PurchaseTransaction.STATUSES.includes(status)) {
      filter.status = status;
    }

    const transactions = await PurchaseTransaction.find(filter)
      .sort({ updatedAt: -1 })
      .populate("dealerId", "firstName lastName mobile email address dealerProfile profilePicture")
      .populate("farmerId", "firstName lastName mobile email farmerProfile profilePicture")
      .populate("requirementId", "crop quantity quantityUnit expectedPrice priceUnit deliveryLocation")
      .lean();

    const txIds = transactions.map((t) => t._id);
    const counterpartyIds = transactions.map((t) =>
      String(t.dealerId?._id || t.dealerId) === String(userId)
        ? t.farmerId?._id || t.farmerId
        : t.dealerId?._id || t.dealerId
    );

    const [myRatings, ratingMap] = await Promise.all([
      Rating.find({
        reviewerId: userId,
        transactionType: "Purchase",
        transactionId: { $in: txIds },
      })
        .select("transactionId rating createdAt")
        .lean(),
      getUsersRatingMap(counterpartyIds),
    ]);

    const myRatingByTx = {};
    for (const r of myRatings) {
      myRatingByTx[String(r.transactionId)] = r.rating;
    }

    const enriched = transactions.map((t) => {
      const myGivenRating = myRatingByTx[String(t._id)] || null;
      return {
        ...t,
        hasRated: myGivenRating !== null,
        myRating: myGivenRating,
        dealerRatingSummary: ratingMap[String(t.dealerId?._id || t.dealerId)] || {
          averageRating: 0,
          totalRatings: 0,
        },
        farmerRatingSummary: ratingMap[String(t.farmerId?._id || t.farmerId)] || {
          averageRating: 0,
          totalRatings: 0,
        },
      };
    });

    return res.status(200).json({
      success: true,
      count: enriched.length,
      data: { transactions: enriched },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/purchase-transactions/:id/respond
 * Dealer accepts or rejects a Pending farmer purchase request.
 */
const respondToPurchaseTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, quantity, agreedPrice } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid transaction ID.", 400));
    }

    if (!["accept", "reject"].includes(action)) {
      return next(new AppError("Action must be accept or reject.", 400));
    }

    const transaction = await PurchaseTransaction.findById(id);
    if (!transaction) {
      return next(new AppError("Purchase transaction not found.", 404));
    }

    if (String(transaction.dealerId) !== String(req.user._id)) {
      return next(new AppError("Only the dealer can accept or reject this purchase request.", 403));
    }

    if (transaction.status !== "Pending") {
      return next(
        new AppError(`Cannot ${action} a transaction with status ${transaction.status}.`, 400)
      );
    }

    if (action === "accept") {
      if (quantity !== undefined && Number(quantity) > 0) {
        transaction.quantity = Number(quantity);
      }
      if (agreedPrice !== undefined && Number(agreedPrice) > 0) {
        transaction.agreedPrice = Number(agreedPrice);
      }
      transaction.status = "Accepted";
    } else {
      transaction.status = "Rejected";
    }

    await transaction.save();

    return res.status(200).json({
      success: true,
      message:
        action === "accept"
          ? "Purchase transaction established!"
          : "Purchase request rejected.",
      data: { transaction },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/purchase-transactions/:id/cancel
 * Either participant cancels a Pending or Accepted purchase transaction.
 */
const cancelPurchaseTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid transaction ID.", 400));
    }

    const transaction = await PurchaseTransaction.findById(id);
    if (!transaction) {
      return next(new AppError("Purchase transaction not found.", 404));
    }

    const side = resolveParticipantSide(transaction, req.user._id, "dealerId", "farmerId");
    if (!side) {
      return next(new AppError("You are not a participant of this transaction.", 403));
    }

    if (!["Pending", "Accepted"].includes(transaction.status)) {
      return next(
        new AppError(`Cannot cancel a transaction with status ${transaction.status}.`, 400)
      );
    }

    transaction.status = "Cancelled";
    await transaction.save();

    return res.status(200).json({
      success: true,
      message: "Purchase transaction cancelled.",
      data: { transaction },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/purchase-transactions/:id/initiate-completion
 * Either Farmer or Dealer marks Accepted purchase as Completed Pending Confirmation.
 */
const initiatePurchaseCompletion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid transaction ID.", 400));
    }

    const transaction = await PurchaseTransaction.findById(id);
    if (!transaction) {
      return next(new AppError("Purchase transaction not found.", 404));
    }

    applyInitiateCompletion({
      doc: transaction,
      userId: req.user._id,
      ...PURCHASE_COMPLETION_CONFIG,
    });
    await transaction.save();

    return res.status(200).json({
      success: true,
      message: "Purchase marked completed. Waiting for confirmation from the other participant.",
      data: { transaction },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/purchase-transactions/:id/confirm-completion
 * Second participant confirms completion -> status becomes Completed.
 */
const confirmPurchaseCompletion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid transaction ID.", 400));
    }

    const transaction = await PurchaseTransaction.findById(id);
    if (!transaction) {
      return next(new AppError("Purchase transaction not found.", 404));
    }

    applyConfirmCompletion({
      doc: transaction,
      userId: req.user._id,
      ...PURCHASE_COMPLETION_CONFIG,
    });
    await transaction.save();

    return res.status(200).json({
      success: true,
      message: "Purchase mutually confirmed! Both parties can now submit a star rating.",
      data: { transaction },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPurchaseTransaction,
  getMyPurchaseTransactions,
  respondToPurchaseTransaction,
  cancelPurchaseTransaction,
  initiatePurchaseCompletion,
  confirmPurchaseCompletion,
};
