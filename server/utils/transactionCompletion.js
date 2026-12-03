const AppError = require("./AppError");

/**
 * Identify which participant side the caller belongs to on a transaction doc.
 * Returns null if the caller is not a participant.
 */
const resolveParticipantSide = (doc, userId, partyAField, partyBField) => {
  const uid = String(userId);
  if (String(doc[partyAField]) === uid) return "A";
  if (String(doc[partyBField]) === uid) return "B";
  return null;
};

/**
 * Step 1 of mutual completion: transition Accepted -> Completed Pending Confirmation.
 */
const applyInitiateCompletion = ({
  doc,
  userId,
  partyAField,
  partyBField,
  partyAConfirmField,
  partyBConfirmField,
}) => {
  const side = resolveParticipantSide(doc, userId, partyAField, partyBField);
  if (!side) {
    throw new AppError("You do not have permission to update a transaction you did not participate in.", 403);
  }

  if (doc.status === "Completed" || doc.status === "Completed Pending Confirmation") {
    throw new AppError(`Transaction is already ${doc.status}.`, 400);
  }

  if (doc.status !== "Accepted") {
    throw new AppError("Only Accepted transactions can be marked for completion confirmation.", 400);
  }

  doc.completionInitiatedBy = userId;
  doc[partyAConfirmField] = side === "A";
  doc[partyBConfirmField] = side === "B";
  doc.status = "Completed Pending Confirmation";
};

/**
 * Step 2 of mutual completion: transition Completed Pending Confirmation -> Completed
 * when the OTHER participant confirms.
 */
const applyConfirmCompletion = ({
  doc,
  userId,
  partyAField,
  partyBField,
  partyAConfirmField,
  partyBConfirmField,
}) => {
  const side = resolveParticipantSide(doc, userId, partyAField, partyBField);
  if (!side) {
    throw new AppError("You do not have permission to confirm a transaction you did not participate in.", 403);
  }

  if (doc.status === "Completed") {
    throw new AppError("Transaction is already mutually completed.", 400);
  }

  if (doc.status !== "Completed Pending Confirmation") {
    throw new AppError("Transaction must be initiated for completion before confirming.", 400);
  }

  const alreadyConfirmed = side === "A" ? doc[partyAConfirmField] : doc[partyBConfirmField];
  if (
    alreadyConfirmed ||
    (doc.completionInitiatedBy && String(doc.completionInitiatedBy) === String(userId))
  ) {
    throw new AppError("Waiting for the other participant to confirm completion.", 400);
  }

  if (side === "A") doc[partyAConfirmField] = true;
  if (side === "B") doc[partyBConfirmField] = true;

  if (doc[partyAConfirmField] && doc[partyBConfirmField]) {
    doc.status = "Completed";
    doc.completedAt = new Date();
  }
};

module.exports = {
  resolveParticipantSide,
  applyInitiateCompletion,
  applyConfirmCompletion,
};
