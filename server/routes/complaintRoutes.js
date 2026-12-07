const express = require("express");
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintStats,
  updateComplaint,
  deleteComplaint,
} = require("../controllers/complaintController");
const { authenticateUser, authorizeRoles } = require("../middleware/authenticate");

const router = express.Router();

// ─── POST /api/complaints ──────────────────────────────────────────────────
// Any logged-in user can submit a complaint
router.post("/", authenticateUser, createComplaint);

// ─── GET /api/complaints/my ────────────────────────────────────────────────
// Logged-in user can view ONLY their own submitted complaints
router.get("/my", authenticateUser, getMyComplaints);

// ─── GET /api/complaints/stats ─────────────────────────────────────────────
// Admin only: Summary statistics for complaints
router.get("/stats", authenticateUser, authorizeRoles("admin"), getComplaintStats);

// ─── GET /api/complaints ───────────────────────────────────────────────────
// Admin only: List all complaints with role, category, status, and search filters
router.get("/", authenticateUser, authorizeRoles("admin"), getAllComplaints);

// ─── PATCH /api/complaints/:id ─────────────────────────────────────────────
// Admin only: Update status, priority, and admin notes
router.patch("/:id", authenticateUser, authorizeRoles("admin"), updateComplaint);

// ─── DELETE /api/complaints/:id ────────────────────────────────────────────
// Admin only: Delete an individual complaint or report
router.delete("/:id", authenticateUser, authorizeRoles("admin"), deleteComplaint);

module.exports = router;
