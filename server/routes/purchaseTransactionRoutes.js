const express = require("express");
const {
  createPurchaseTransaction,
  getMyPurchaseTransactions,
  respondToPurchaseTransaction,
  cancelPurchaseTransaction,
  initiatePurchaseCompletion,
  confirmPurchaseCompletion,
} = require("../controllers/purchaseTransactionController");
const { authenticateUser } = require("../middleware/authenticate");
const { authorizeRoles } = require("../middleware/authorize");

const router = express.Router();

router.use(authenticateUser);

// Farmer initiates a purchase request from a dealer crop requirement
router.post("/", authorizeRoles("farmer"), createPurchaseTransaction);

// Farmer or Dealer fetches their purchase transactions
router.get("/my", authorizeRoles("farmer", "dealer"), getMyPurchaseTransactions);

// Dealer accepts or rejects a Pending purchase request
router.patch("/:id/respond", authorizeRoles("dealer"), respondToPurchaseTransaction);

// Either participant cancels a Pending/Accepted purchase transaction
router.patch("/:id/cancel", authorizeRoles("farmer", "dealer"), cancelPurchaseTransaction);

// Either participant initiates completion confirmation
router.patch("/:id/initiate-completion", authorizeRoles("farmer", "dealer"), initiatePurchaseCompletion);

// Second participant confirms purchase completion
router.patch("/:id/confirm-completion", authorizeRoles("farmer", "dealer"), confirmPurchaseCompletion);

module.exports = router;
