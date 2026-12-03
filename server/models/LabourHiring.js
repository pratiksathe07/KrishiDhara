const mongoose = require("mongoose");

const TRANSACTION_STATUSES = [
  "Pending",
  "Accepted",
  "Completed Pending Confirmation",
  "Completed",
  "Rejected",
  "Cancelled",
];

const labourHiringSchema = new mongoose.Schema(
  {
    requirementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LabourRequirement",
      required: [true, "Labour requirement ID is required."],
      index: true,
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Farmer ID is required."],
      index: true,
    },
    labourId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Labourer ID is required."],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: TRANSACTION_STATUSES,
        message: "Invalid hiring status.",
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
    labourConfirmedCompletion: {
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

labourHiringSchema.index({ farmerId: 1, status: 1, createdAt: -1 });
labourHiringSchema.index({ labourId: 1, status: 1, createdAt: -1 });
labourHiringSchema.index(
  { requirementId: 1, labourId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["Pending", "Accepted", "Completed Pending Confirmation", "Completed"] },
    },
  }
);

const LabourHiring = mongoose.model("LabourHiring", labourHiringSchema);
LabourHiring.STATUSES = TRANSACTION_STATUSES;

module.exports = LabourHiring;
