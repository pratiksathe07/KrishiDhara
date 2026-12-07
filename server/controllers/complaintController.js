const crypto = require("crypto");
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");
const AppError = require("../utils/AppError");

const ALL_ALLOWED_CATEGORIES = [
  ...Complaint.SUPPORT_CATEGORIES,
  "fraud",
  "payment",
  "behavior",
  "quality",
  "app_issue",
  "other",
];

const STATUS_ALIASES = {
  open: "Submitted",
  in_review: "Under Review",
  resolved: "Resolved",
  rejected: "Rejected",
};

const ROLE_DISPLAY_MAP = {
  farmer: "Farmer",
  dealer: "Dealer",
  labour: "Worker",
  admin: "Admin",
};

const generateComplaintId = () => {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const hex = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KD-${ymd}-${hex}`;
};

const formatComplaintRecord = (doc) => {
  if (!doc) return doc;
  const fallbackName = doc.raisedBy
    ? `${doc.raisedBy.firstName || ""} ${doc.raisedBy.lastName || ""}`.trim()
    : "";
  const fallbackRole = doc.raisedBy?.role ? ROLE_DISPLAY_MAP[doc.raisedBy.role] || doc.raisedBy.role : "";
  const canonicalStatus = STATUS_ALIASES[doc.status] || doc.status || "Submitted";

  return {
    ...doc,
    complaintId: doc.complaintId || `KD-${String(doc._id).slice(-6).toUpperCase()}`,
    userId: doc.userId || doc.raisedBy?._id || doc.raisedBy,
    userName: doc.userName || fallbackName || "KrishiDhara User",
    userRole: doc.userRole || fallbackRole || "User",
    status: canonicalStatus,
    adminResponse: doc.adminResponse || doc.adminNote || "",
  };
};

/**
 * @desc    Submit a new Help & Support complaint (or report)
 * @route   POST /api/complaints
 * @access  Private (Authenticated users)
 */
const createComplaint = async (req, res, next) => {
  try {
    const { type, category, subject, description, againstUser, priority } = req.body;

    if (!category || typeof category !== "string" || !ALL_ALLOWED_CATEGORIES.includes(category.trim())) {
      return next(new AppError("Please select a valid complaint category.", 400));
    }

    const cleanCategory = category.trim();
    const cleanDescription = typeof description === "string" ? description.trim() : "";

    // Description is mandatory strictly when category is "Other" / "other"
    if ((cleanCategory === "Other" || cleanCategory === "other") && !cleanDescription) {
      return next(new AppError("Please describe your issue before submitting.", 400));
    }

    let validAgainstUser = null;
    if (againstUser) {
      if (!mongoose.Types.ObjectId.isValid(againstUser)) {
        return next(new AppError("Invalid againstUser ID.", 400));
      }
      validAgainstUser = againstUser;
    }

    const resolvedSubject =
      typeof subject === "string" && subject.trim() ? subject.trim() : cleanCategory;

    const resolvedUserName = `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim();
    const resolvedUserRole = ROLE_DISPLAY_MAP[req.user.role] || "Farmer";

    let complaint = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        complaint = await Complaint.create({
          complaintId: generateComplaintId(),
          userId: req.user._id,
          userName: resolvedUserName,
          userRole: resolvedUserRole,
          type: type === "report" ? "report" : "complaint",
          category: cleanCategory,
          subject: resolvedSubject.slice(0, 150),
          description: cleanDescription,
          raisedBy: req.user._id,
          againstUser: validAgainstUser,
          priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
          status: "Submitted",
        });
        break;
      } catch (err) {
        if (err?.code === 11000 && attempt < 2) continue;
        throw err;
      }
    }

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate("raisedBy", "firstName lastName role")
      .lean();

    res.status(201).json({
      success: true,
      message: "Your complaint has been submitted successfully. Our support team will review it.",
      data: { complaint: formatComplaintRecord(populatedComplaint) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get complaints submitted by the currently authenticated user
 * @route   GET /api/complaints/my
 * @access  Private (Authenticated users)
 */
const getMyComplaints = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const complaints = await Complaint.find({
      $or: [{ userId }, { raisedBy: userId }],
    })
      .select("complaintId userId userName userRole category subject description status adminResponse adminNote resolvedAt createdAt updatedAt")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = complaints.map(formatComplaintRecord);

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: { complaints: formatted },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all complaints with role, category, status, and search filters
 * @route   GET /api/complaints
 * @access  Private (Admin only)
 */
const getAllComplaints = async (req, res, next) => {
  try {
    const { status, role, category, type, priority, search } = req.query;

    const conditions = [];

    if (status && status !== "all") {
      if (status === "Submitted" || status === "open") {
        conditions.push({ status: { $in: ["Submitted", "open"] } });
      } else if (status === "Under Review" || status === "in_review") {
        conditions.push({ status: { $in: ["Under Review", "in_review"] } });
      } else if (status === "Resolved" || status === "resolved") {
        conditions.push({ status: { $in: ["Resolved", "resolved"] } });
      } else if (status === "Rejected" || status === "rejected") {
        conditions.push({ status: { $in: ["Rejected", "rejected"] } });
      } else {
        conditions.push({ status });
      }
    }

    if (role && role !== "all") {
      const rLower = role.toLowerCase();
      if (rLower === "farmer") {
        conditions.push({ userRole: { $in: ["Farmer", "farmer"] } });
      } else if (rLower === "dealer") {
        conditions.push({ userRole: { $in: ["Dealer", "dealer"] } });
      } else if (rLower === "worker" || rLower === "labour") {
        conditions.push({ userRole: { $in: ["Worker", "labour"] } });
      } else {
        conditions.push({ userRole: role });
      }
    }

    if (category && category !== "all") {
      conditions.push({ category });
    }

    if (type && type !== "all") {
      conditions.push({ type });
    }

    if (priority && priority !== "all") {
      conditions.push({ priority });
    }

    if (search && search.trim()) {
      const q = search.trim();
      conditions.push({
        $or: [
          { complaintId: { $regex: q, $options: "i" } },
          { userName: { $regex: q, $options: "i" } },
          { subject: { $regex: q, $options: "i" } },
          { category: { $regex: q, $options: "i" } },
        ],
      });
    }

    const filter = conditions.length > 0 ? { $and: conditions } : {};

    const complaints = await Complaint.find(filter)
      .populate("raisedBy", "firstName lastName role mobile email")
      .populate("againstUser", "firstName lastName role mobile email")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = complaints.map(formatComplaintRecord);

    res.status(200).json({
      success: true,
      count: formatted.length,
      data: { complaints: formatted },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get complaint counts / statistics for Admin Dashboard
 * @route   GET /api/complaints/stats
 * @access  Private (Admin only)
 */
const getComplaintStats = async (req, res, next) => {
  try {
    const [total, submitted, underReview, inProgress, resolved, rejected] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: { $in: ["Submitted", "open"] } }),
      Complaint.countDocuments({ status: { $in: ["Under Review", "in_review"] } }),
      Complaint.countDocuments({ status: "In Progress" }),
      Complaint.countDocuments({ status: { $in: ["Resolved", "resolved"] } }),
      Complaint.countDocuments({ status: { $in: ["Rejected", "rejected"] } }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        submitted,
        underReview,
        inProgress,
        resolved,
        rejected,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update complaint status, admin response, and priority
 * @route   PATCH /api/complaints/:id
 * @access  Private (Admin only)
 */
const updateComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, priority, adminResponse, adminNote } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid complaint ID.", 400));
    }

    const existing = await Complaint.findById(id);
    if (!existing) {
      return next(new AppError("Complaint not found.", 404));
    }

    const updateFields = {};

    if (status) {
      const canonical = STATUS_ALIASES[status] || status;
      if (!Complaint.SUPPORT_STATUSES.includes(canonical)) {
        return next(
          new AppError(
            `Invalid status. Allowed values: ${Complaint.SUPPORT_STATUSES.join(", ")}`,
            400
          )
        );
      }
      updateFields.status = canonical;
      updateFields.resolvedAt = canonical === "Resolved" ? new Date() : null;
    }

    if (priority) {
      const validPriorities = ["low", "medium", "high"];
      if (!validPriorities.includes(priority)) {
        return next(
          new AppError(
            `Invalid priority. Allowed values: ${validPriorities.join(", ")}`,
            400
          )
        );
      }
      updateFields.priority = priority;
    }

    const resolvedResponse = adminResponse !== undefined ? adminResponse : adminNote;
    if (resolvedResponse !== undefined) {
      const cleanResp = String(resolvedResponse).trim();
      updateFields.adminResponse = cleanResp;
      updateFields.adminNote = cleanResp;
    }

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    )
      .populate("raisedBy", "firstName lastName role mobile email")
      .populate("againstUser", "firstName lastName role mobile email")
      .lean();

    res.status(200).json({
      success: true,
      message: "Complaint updated successfully.",
      data: { complaint: formatComplaintRecord(updatedComplaint) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete an individual complaint or report
 * @route   DELETE /api/complaints/:id
 * @access  Private (Admin only)
 */
const deleteComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid complaint ID.", 400));
    }

    const complaint = await Complaint.findByIdAndDelete(id);
    if (!complaint) {
      return next(new AppError("Complaint not found.", 404));
    }

    res.status(200).json({
      success: true,
      message: "Complaint deleted successfully.",
      data: { id: complaint._id },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintStats,
  updateComplaint,
  deleteComplaint,
};
