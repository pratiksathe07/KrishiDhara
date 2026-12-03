import { Star } from "lucide-react";

/**
 * Compact star rating badge for user cards and feeds.
 */
const InlineStarBadge = ({ ratingSummary }) => {
  const total = ratingSummary?.totalRatings || 0;
  const avg = ratingSummary?.averageRating || 0;

  if (total === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-white/60 border border-white/15">
        <Star className="w-3 h-3 text-white/40" />
        <span>No ratings yet</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
      <span>{avg.toFixed(1)}</span>
      <span className="text-amber-200/75 font-medium">({total})</span>
    </span>
  );
};

export default InlineStarBadge;
