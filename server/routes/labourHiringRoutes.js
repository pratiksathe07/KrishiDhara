const express = require("express");
const {
  applyForRequirement,
  getMyHirings,
  respondToHiring,
  cancelHiring,
  initiateCompletion,
  confirmCompletion,
} = require("../controllers/labourHiringController");
const { authenticateUser } = require("../middleware/authenticate");
const { authorizeRoles } = require("../middleware/authorize");

const router = express.Router();

// All hiring workflow routes require authentication
router.use(authenticateUser);

// Labourer applies for a farmer's requirement
router.post("/apply", authorizeRoles("labour"), applyForRequirement);

// Farmer or Labourer fetches their hiring records
router.get("/my", authorizeRoles("farmer", "labour"), getMyHirings);

// Farmer accepts or rejects a Pending application
router.patch("/:id/respond", authorizeRoles("farmer"), respondToHiring);

// Either participant cancels a Pending/Accepted hiring
router.patch("/:id/cancel", authorizeRoles("farmer", "labour"), cancelHiring);

// Either participant initiates completion confirmation (Accepted -> Completed Pending Confirmation)
router.patch("/:id/initiate-completion", authorizeRoles("farmer", "labour"), initiateCompletion);

// Second participant confirms completion (Completed Pending Confirmation -> Completed)
router.patch("/:id/confirm-completion", authorizeRoles("farmer", "labour"), confirmCompletion);

module.exports = router;
