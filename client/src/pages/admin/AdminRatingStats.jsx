import { Star, Tractor, Users, Store, ShieldAlert, Activity, RefreshCw } from "lucide-react";

const STAR_TIERS = [
  { star: 5, label: "5 Stars", barClass: "from-emerald-400 to-green-500" },
  { star: 4, label: "4 Stars", barClass: "from-lime-400 to-emerald-500" },
  { star: 3, label: "3 Stars", barClass: "from-amber-400 to-yellow-500" },
  { star: 2, label: "2 Stars", barClass: "from-orange-400 to-amber-500" },
  { star: 1, label: "1 Star", barClass: "from-red-500 to-rose-500" },
];

/**
 * Admin Rating Statistics Section
 * Displays platform-wide KPI cards, 1-5 star distribution chart, suspicious pattern alerts,
 * and recent star-only rating activity from MongoDB (no written reviews).
 */
const AdminRatingStats = ({ ratingStats, loading = false, onRefresh, compact = false }) => {
  const totalRatings = ratingStats?.totalRatings || 0;
  const overallAverage = ratingStats?.overallAverage || 0;
  const roleAverages = ratingStats?.roleAverages || {
    farmer: { averageRating: 0, totalRatings: 0 },
    labour: { averageRating: 0, totalRatings: 0 },
    dealer: { averageRating: 0, totalRatings: 0 },
  };
  const distribution = ratingStats?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const suspiciousPatterns = ratingStats?.suspiciousPatterns || [];
  const recentActivity = ratingStats?.recentActivity || [];

  const maxBucket = Math.max(1, ...Object.values(distribution));

  const kpiCards = [
    {
      title: "Total Ratings",
      value: loading ? "..." : String(totalRatings),
      sub: "Platform-wide ratings",
      icon: Star,
      color: "text-amber-400",
      bg: "bg-amber-500/15 border border-amber-400/25",
    },
    {
      title: "Overall Average",
      value: loading ? "..." : totalRatings ? `${overallAverage.toFixed(1)} / 5` : "—",
      sub: totalRatings ? "Verified average score" : "No ratings yet",
      icon: Activity,
      color: "text-primary-400",
      bg: "bg-primary-500/15 border border-primary-400/25",
    },
    {
      title: "Farmer Avg Rating",
      value: loading
        ? "..."
        : roleAverages.farmer.totalRatings
        ? `${roleAverages.farmer.averageRating.toFixed(1)} / 5`
        : "—",
      sub: `${roleAverages.farmer.totalRatings} ratings received`,
      icon: Tractor,
      color: "text-blue-400",
      bg: "bg-blue-500/15 border border-blue-400/25",
    },
    {
      title: "Labour Avg Rating",
      value: loading
        ? "..."
        : roleAverages.labour.totalRatings
        ? `${roleAverages.labour.averageRating.toFixed(1)} / 5`
        : "—",
      sub: `${roleAverages.labour.totalRatings} ratings received`,
      icon: Users,
      color: "text-orange-400",
      bg: "bg-orange-500/15 border border-orange-400/25",
    },
    {
      title: "Dealer Avg Rating",
      value: loading
        ? "..."
        : roleAverages.dealer.totalRatings
        ? `${roleAverages.dealer.averageRating.toFixed(1)} / 5`
        : "—",
      sub: `${roleAverages.dealer.totalRatings} ratings received`,
      icon: Store,
      color: "text-purple-400",
      bg: "bg-purple-500/15 border border-purple-400/25",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            <span>Platform Rating Statistics</span>
          </h3>
          <p className="text-xs sm:text-sm text-white/60 mt-0.5">
            Star-only rating breakdown across Farmers, Labourers, and Dealers (calculated dynamically from MongoDB).
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white/90 transition cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-primary-400" : "text-primary-400"} />
            <span>Refresh Ratings</span>
          </button>
        )}
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.title}
            className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-5 flex flex-col gap-3 shadow-xl hover:border-primary-400/35 transition"
          >
            <div className="flex items-center justify-between">
              <div className={`h-10 w-10 rounded-xl ${card.bg} flex items-center justify-center ${card.color}`}>
                <card.icon size={20} />
              </div>
              <span className="text-[11px] font-semibold text-white/50">{card.title}</span>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">{card.value}</p>
              <p className="text-xs text-white/55 mt-0.5">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Star-wise Distribution Chart + Pattern Monitoring */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Star-Wise Distribution Chart */}
        <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-5">
            <h4 className="text-base font-bold text-white">Star-Wise Rating Distribution</h4>
            <span className="text-xs text-white/60 font-semibold">{totalRatings} total</span>
          </div>

          <div className="space-y-3.5">
            {STAR_TIERS.map(({ star, label, barClass }) => {
              const count = distribution[star] || 0;
              const widthPct = totalRatings > 0 ? Math.round((count / maxBucket) * 100) : 0;
              const sharePct = totalRatings > 0 ? Math.round((count / totalRatings) * 100) : 0;

              return (
                <div key={star} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1.5 text-white/90">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {label}
                    </span>
                    <span className="text-white/75 tabular-nums">
                      {count} {count === 1 ? "rating" : "ratings"} ({sharePct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden border border-white/10">
                    <div
                      className={`h-full bg-gradient-to-r ${barClass} rounded-full transition-all duration-500`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Suspicious Rating Pattern Monitoring */}
        <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-6 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Rating Pattern Monitoring</span>
            </h4>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                suspiciousPatterns.length > 0
                  ? "bg-red-500/20 text-red-300 border-red-400/35"
                  : "bg-emerald-500/20 text-emerald-300 border-emerald-400/35"
              }`}
            >
              {suspiciousPatterns.length > 0 ? `${suspiciousPatterns.length} Flagged` : "Healthy"}
            </span>
          </div>

          {suspiciousPatterns.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
              <p className="text-sm font-bold text-emerald-300">No Suspicious Rating Patterns Detected</p>
              <p className="text-xs text-white/60 mt-1 max-w-sm">
                Monitoring checks for high-frequency rating bursts, extreme 1-star skews, and repetitive pair clusters automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-64 pr-1">
              {suspiciousPatterns.map((alert, i) => (
                <div
                  key={`${alert.userId}-${i}`}
                  className="bg-red-500/10 border border-red-400/30 rounded-xl p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-red-200">{alert.type}</span>
                    <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/25 text-red-200">
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-white font-semibold">{alert.userLabel}</p>
                  <p className="text-white/70">{alert.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Star Rating Activity (full tab only) */}
      {!compact && (
        <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl overflow-hidden shadow-xl">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <h4 className="text-base font-bold text-white">Recent Rating Activity</h4>
            <span className="text-xs text-white/55 font-medium">Latest 15 star submissions</span>
          </div>

          {recentActivity.length === 0 ? (
            <div className="p-8 text-center text-xs text-white/55">
              No ratings have been submitted yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-white/60 uppercase bg-black/35 border-b border-white/10 font-bold">
                  <tr>
                    <th className="px-6 py-3">Reviewer</th>
                    <th className="px-6 py-3">Receiver</th>
                    <th className="px-6 py-3">Transaction Type</th>
                    <th className="px-6 py-3">Star Rating</th>
                    <th className="px-6 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {recentActivity.map((item) => (
                    <tr key={item._id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-white">{item.reviewer?.name}</p>
                        <p className="text-xs text-white/50 capitalize">{item.reviewer?.role}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-white">{item.receiver?.name}</p>
                        <p className="text-xs text-white/50 capitalize">{item.receiver?.role}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/85">
                          {item.transactionType}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          {item.rating} / 5
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-white/65">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminRatingStats;
