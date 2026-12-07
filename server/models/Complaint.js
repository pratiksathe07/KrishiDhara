const mongoose = require("mongoose");

const SUPPORT_CATEGORIES = [
  "Login / Registration Issues",
  "Unable to Access My Dashboard",
  "Profile Update Issues",
  "Problem with Posting Requirements",
  "Problem with Finding Workers / Jobs",
  "Dealer Requirements Issues",
  "Incorrect or Missing Information",
  "Website Not Working / Technical Issues",
  "Account or Security Issues",
  "Other",
];

const LEGACY_CATEGORIES = [
  "fraud",
  "payment",
  "behavior",
  "quality",
  "app_issue",
  "other",
];

const SUPPORT_STATUSES = [
  "Submitted",
  "Under Review",
  "In Progress",
  "Resolved",
  "Rejected",
];

const LEGACY_STATUSES = ["open", "in_review", "resolved", "rejected"];

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    userName: {
      type: String,
      trim: true,
      default: "",
      maxlength: [120, "User name cannot exceed 120 characters."],
    },
    userRole: {
      type: String,
      enum: ["Farmer", "Dealer", "Worker", "Admin", "farmer", "dealer", "labour", "admin"],
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ["complaint", "report"],
        message: "Type must be either complaint or report.",
      },
      default: "complaint",
      required: [true, "Type is required."],
    },
    category: {
      type: String,
      enum: {
        values: [...SUPPORT_CATEGORIES, ...LEGACY_CATEGORIES],
        message: "Please select a valid complaint category.",
      },
      required: [true, "Category is required."],
      index: true,
    },
    subject: {
      type: String,
      trim: true,
      default: "",
      maxlength: [150, "Subject cannot exceed 150 characters."],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [3000, "Description cannot exceed 3000 characters."],
    },
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User raising the complaint/report is required."],
      index: true,
    },
    againstUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: [...SUPPORT_STATUSES, ...LEGACY_STATUSES],
        message: "Invalid complaint status.",
      },
      default: "Submitted",
      index: true,
    },
    priority: {
      type: String,
      enum: {
        values: ["low", "medium", "high"],
        message: "Priority must be one of: low, medium, high.",
      },
      default: "medium",
    },
    adminResponse: {
      type: String,
      default: "",
      trim: true,
      maxlength: [2000, "Admin response cannot exceed 2000 characters."],
    },
    adminNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: [2000, "Admin note cannot exceed 2000 characters."],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for optimal query performance on dashboard filtering
complaintSchema.index({ status: 1, createdAt: -1 });
complaintSchema.index({ userRole: 1, status: 1 });
complaintSchema.index({ userId: 1, createdAt: -1 });
complaintSchema.index({ createdAt: -1 });

const Complaint = mongoose.model("Complaint", complaintSchema);
Complaint.SUPPORT_CATEGORIES = SUPPORT_CATEGORIES;
Complaint.SUPPORT_STATUSES = SUPPORT_STATUSES;

module.exports = Complaint;
