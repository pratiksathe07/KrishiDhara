const mongoose = require("mongoose");
const Rating = require("../models/Rating");
const User = require("../models/User");

const EMPTY_DISTRIBUTION = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

/**
 * Compute dynamic average rating, total ratings, and 1-5 distribution for a user.
 */
const getUserRatingSummary = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { averageRating: 0, totalRatings: 0, distribution: { ...EMPTY_DISTRIBUTION } };
  }

  const objectId = new mongoose.Types.ObjectId(userId);
  const rows = await Rating.aggregate([
    { $match: { receiverId: objectId } },
    { $group: { _id: "$rating", count: { $sum: 1 } } },
  ]);

  const distribution = { ...EMPTY_DISTRIBUTION };
  let totalRatings = 0;
  let weightedSum = 0;

  for (const row of rows) {
    const star = Number(row._id);
    if (star >= 1 && star <= 5) {
      distribution[star] = row.count;
      totalRatings += row.count;
      weightedSum += star * row.count;
    }
  }

  const averageRating =
    totalRatings > 0 ? Math.round((weightedSum / totalRatings) * 10) / 10 : 0;

  return { averageRating, totalRatings, distribution };
};

/**
 * Batch compute { averageRating, totalRatings } map keyed by userId string.
 */
const getUsersRatingMap = async (userIds = []) => {
  const validIds = [
    ...new Set(
      userIds
        .map((id) => (id ? String(id) : ""))
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
    ),
  ].map((id) => new mongoose.Types.ObjectId(id));

  if (validIds.length === 0) return {};

  const rows = await Rating.aggregate([
    { $match: { receiverId: { $in: validIds } } },
    {
      $group: {
        _id: "$receiverId",
        totalRatings: { $sum: 1 },
        averageRating: { $avg: "$rating" },
      },
    },
  ]);

  const map = {};
  for (const row of rows) {
    map[String(row._id)] = {
      averageRating: Math.round((row.averageRating || 0) * 10) / 10,
      totalRatings: row.totalRatings || 0,
    };
  }
  return map;
};

/**
 * Aggregate platform-wide rating statistics and pattern monitoring insights for Admin.
 */
const getAdminPlatformRatingStats = async () => {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const [
    overallAgg,
    distAgg,
    roleAgg,
    recentRatings,
    burstReviewers,
    lowSkewReviewers,
    pairClusters,
  ] = await Promise.all([
    Rating.aggregate([
      {
        $group: {
          _id: null,
          totalRatings: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
    ]),
    Rating.aggregate([
      { $group: { _id: "$rating", count: { $sum: 1 } } },
    ]),
    Rating.aggregate([
      {
        $group: {
          _id: "$receiverRole",
          count: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
    ]),
    Rating.find({})
      .sort({ createdAt: -1 })
      .limit(15)
      .populate("reviewerId", "firstName lastName role")
      .populate("receiverId", "firstName lastName role")
      .lean(),
    // Pattern 1: >= 5 ratings submitted by a single user within 1 hour
    Rating.aggregate([
      { $match: { createdAt: { $gte: oneHourAgo } } },
      { $group: { _id: "$reviewerId", count: { $sum: 1 } } },
      { $match: { count: { $gte: 5 } } },
    ]),
    // Pattern 2: >= 3 ratings submitted where >= 80% are 1-star
    Rating.aggregate([
      {
        $group: {
          _id: "$reviewerId",
          total: { $sum: 1 },
          oneStars: { $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] } },
        },
      },
      {
        $match: {
          total: { $gte: 3 },
          $expr: { $gte: [{ $divide: ["$oneStars", "$total"] }, 0.8] },
        },
      },
    ]),
    // Pattern 3: Same reviewer-receiver pair with >= 3 extreme ratings (1 or 5)
    Rating.aggregate([
      { $match: { rating: { $in: [1, 5] } } },
      {
        $group: {
          _id: { reviewerId: "$reviewerId", receiverId: "$receiverId", rating: "$rating" },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gte: 3 } } },
    ]),
  ]);

  const totalRatings = overallAgg[0]?.totalRatings || 0;
  const overallAverage =
    totalRatings > 0
      ? Math.round((overallAgg[0].averageRating || 0) * 10) / 10
      : 0;

  const distribution = { ...EMPTY_DISTRIBUTION };
  for (const row of distAgg) {
    const star = Number(row._id);
    if (star >= 1 && star <= 5) {
      distribution[star] = row.count;
    }
  }

  const roleAverages = {
    farmer: { averageRating: 0, totalRatings: 0 },
    labour: { averageRating: 0, totalRatings: 0 },
    dealer: { averageRating: 0, totalRatings: 0 },
  };
  for (const row of roleAgg) {
    if (roleAverages[row._id]) {
      roleAverages[row._id] = {
        averageRating: Math.round((row.averageRating || 0) * 10) / 10,
        totalRatings: row.count || 0,
      };
    }
  }

  // Enrich suspicious pattern user names from User collection
  const flaggedUserIds = new Set();
  for (const b of burstReviewers) flaggedUserIds.add(String(b._id));
  for (const l of lowSkewReviewers) flaggedUserIds.add(String(l._id));
  for (const p of pairClusters) {
    flaggedUserIds.add(String(p._id.reviewerId));
    flaggedUserIds.add(String(p._id.receiverId));
  }

  const userLookup = {};
  if (flaggedUserIds.size > 0) {
    const flaggedUsers = await User.find({
      _id: { $in: [...flaggedUserIds].map((id) => new mongoose.Types.ObjectId(id)) },
    })
      .select("firstName lastName role")
      .lean();
    for (const u of flaggedUsers) {
      userLookup[String(u._id)] = u;
    }
  }

  const formatUserLabel = (id) => {
    const u = userLookup[String(id)];
    return u ? `${u.firstName} ${u.lastName} (${u.role})` : String(id).slice(-6);
  };

  const suspiciousPatterns = [];
  for (const b of burstReviewers) {
    suspiciousPatterns.push({
      type: "High-Frequency Burst",
      severity: "high",
      userId: String(b._id),
      userLabel: formatUserLabel(b._id),
      detail: `${b.count} ratings submitted within the last 1 hour`,
      count: b.count,
    });
  }
  for (const l of lowSkewReviewers) {
    suspiciousPatterns.push({
      type: "Repeated 1-Star Pattern",
      severity: "medium",
      userId: String(l._id),
      userLabel: formatUserLabel(l._id),
      detail: `${l.oneStars} of ${l.total} submitted ratings are 1-star`,
      count: l.oneStars,
    });
  }
  for (const p of pairClusters) {
    suspiciousPatterns.push({
      type: `Repeated ${p._id.rating}-Star Concentration`,
      severity: "medium",
      userId: String(p._id.reviewerId),
      userLabel: `${formatUserLabel(p._id.reviewerId)} -> ${formatUserLabel(p._id.receiverId)}`,
      detail: `${p.count} identical ${p._id.rating}-star ratings between the same pair`,
      count: p.count,
    });
  }

  const recentActivity = recentRatings.map((r) => ({
    _id: r._id,
    rating: r.rating,
    transactionType: r.transactionType,
    createdAt: r.createdAt,
    reviewer: r.reviewerId
      ? {
          _id: r.reviewerId._id,
          name: `${r.reviewerId.firstName} ${r.reviewerId.lastName}`.trim(),
          role: r.reviewerId.role,
        }
      : { name: "Unknown User", role: r.reviewerRole },
    receiver: r.receiverId
      ? {
          _id: r.receiverId._id,
          name: `${r.receiverId.firstName} ${r.receiverId.lastName}`.trim(),
          role: r.receiverId.role,
        }
      : { name: "Unknown User", role: r.receiverRole },
  }));

  return {
    totalRatings,
    overallAverage,
    roleAverages,
    distribution,
    recentActivity,
    suspiciousPatterns,
  };
};

module.exports = {
  getUserRatingSummary,
  getUsersRatingMap,
  getAdminPlatformRatingStats,
};
