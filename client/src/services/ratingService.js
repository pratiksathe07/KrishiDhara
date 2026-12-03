import api from "./api";

/**
 * Submit a star-only (1-5) rating for a completed transaction.
 * @param {Object} data - { transactionId, transactionType: "Hiring" | "Purchase", rating: 1..5 }
 */
export const submitRating = (data) => api.post("/ratings", data);

/** Fetch authenticated user's rating summary (averageRating, totalRatings, distribution). */
export const getMyRatingSummary = () => api.get("/ratings/me/summary");

/** Fetch another user's rating summary by ID. */
export const getUserRatingSummary = (userId) => api.get(`/ratings/user/${userId}/summary`);

/** Fetch completed eligible transactions awaiting ratings & recently submitted ratings. */
export const getEligibleRatings = () => api.get("/ratings/eligible");
