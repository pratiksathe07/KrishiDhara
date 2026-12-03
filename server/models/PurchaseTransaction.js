const mongoose = require("mongoose");

const TRANSACTION_STATUSES = [
  "Pending",
  "Accepted",
  "Completed Pending Confirmation",
  "Completed",
  "Rejected",
  "Cancelled",
];

const purchaseTransactionSchema = new mongoose.Schema(
  {
    requirementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseRequirement",
      required: [true, "Purchase requirement ID is required."],
      index: true,
    },
    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Dealer ID is required."],
      index: true,
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Farmer ID is required."],
      index: true,
    },
    crop: {
      type: String,
      required: [true, "Crop name is required."],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required."],
      min: [0.01, "Quantity must be greater than zero."],
    },
    quantityUnit: {
      type: String,
      required: [true, "Quantity unit is required."],
      enum: ["Ton", "Quintal", "Kilogram (kg)"],
    },
    agreedPrice: {
      type: Number,
      required: [true, "Agreed price is required."],
      min: [0.01, "Agreed price must be greater than zero."],
    },
    priceUnit: {
      type: String,
      required: [true, "Price unit is required."],
      enum: ["Per ton", "Per quintal", "Per kg"],
    },
    status: {
      type: String,
      enum: {
        values: TRANSACTION_STATUSES,
        message: "Invalid purchase transaction status.",
      },
      default: "Pending",
      index: true,
    },
    completionInitiatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    farmerConfirmedCompletion: {
      type: Boolean,
      default: false,
    },
    dealerConfirmedCompletion: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

purchaseTransactionSchema.index({ dealerId: 1, status: 1, createdAt: -1 });
purchaseTransactionSchema.index({ farmerId: 1, status: 1, createdAt: -1 });
purchaseTransactionSchema.index(
  { requirementId: 1, farmerId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["Pending", "Accepted", "Completed Pending Confirmation"] },
    },
  }
);

const PurchaseTransaction = mongoose.model("PurchaseTransaction", purchaseTransactionSchema);
PurchaseTransaction.STATUSES = TRANSACTION_STATUSES;

module.exports = PurchaseTransaction;
