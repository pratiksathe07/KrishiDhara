import { Star } from "lucide-react";

const STAR_TIERS = [5, 4, 3, 2, 1];

/**
 * Displays a user's received average rating, total ratings count, and 5-to-1 star distribution.
 */
const RatingSummaryCard = ({ summary, loading = false, title = "Received Ratings" }) => {
  const totalRatings = summary?.totalRatings || 0;
  const averageRating = summary?.averageRating || 0;
  const distribution = summary?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  if (loading) {
    return (
      <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl text-white h-full flex flex-col justify-center">
        <h2 className="text-base font-bold text-white mb-2">{title}</h2>
        <div className="h-24 flex items-center justify-center text-xs text-white/55 font-medium animate-pulse">
          Loading rating statistics...
        </div>
      </div>
    );
  }

  return (
    <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl text-white h-full flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <h2 className="text-base font-bold text-white">{title}</h2>
        </div>
        <span className="text-xs font-semibold text-white/65 bg-white/10 border border-white/15 px-3 py-1 rounded-full">
          {totalRatings} {totalRatings === 1 ? "rating" : "ratings"}
        </span>
      </div>

      {totalRatings === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
          <div className="flex items-center justify-center gap-1 mb-2">
            {STAR_TIERS.map((s) => (
              <Star key={s} className="w-5 h-5 text-white/20" />
            ))}
          </div>
          <p className="text-sm font-bold text-white/80">No ratings yet</p>
          <p className="text-xs text-white/55 mt-1">
            Ratings appear after mutually completed transactions.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Left: Average Score */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
            <p className="text-xs font-semibold text-white/60 mb-1">Average Rating</p>
            <p className="text-3xl font-extrabold text-white tracking-tight">
              {averageRating.toFixed(1)} <span className="text-base text-white/55 font-semibold">/ 5</span>
            </p>
            <div className="flex items-center justify-center gap-1 my-2" aria-label={`Average rating ${averageRating} out of 5`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(averageRating)
                      ? "text-amber-400 fill-amber-400"
                      : "text-white/25"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-primary-300 font-semibold">
              Based on {totalRatings} verified {totalRatings === 1 ? "rating" : "ratings"}
            </p>
          </div>

          {/* Right: 5-to-1 Star Distribution */}
          <div className="md:col-span-2 space-y-2">
            {STAR_TIERS.map((star) => {
              const count = distribution[star] || 0;
              const pct = totalRatings > 0 ? Math.round((count / totalRatings) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-16 font-semibold text-white/85 shrink-0">
                    {star} {star === 1 ? "Star" : "Stars"}
                  </span>
                  <div className="flex-1 h-2.5 bg-white/10 rounded-full overflow-hidden border border-white/5">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-primary-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-20 text-right font-semibold text-white/75 tabular-nums shrink-0">
                    {count} {count === 1 ? "rating" : "ratings"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default RatingSummaryCard;
