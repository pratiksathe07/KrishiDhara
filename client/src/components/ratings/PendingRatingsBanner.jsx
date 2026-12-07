import { Star } from "lucide-react";

/**
 * Displays completed eligible transactions for which the current user has not yet submitted a rating.
 */
const PendingRatingsBanner = ({ pendingRatings = [], loading = false, onOpenRate }) => {
  if (loading) return null;

  return (
    <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl text-white h-full flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <h3 className="text-sm sm:text-base font-bold text-white">
            Completed Transactions Awaiting Your Rating
          </h3>
        </div>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
          {pendingRatings.length} Pending
        </span>
      </div>

      {pendingRatings.length === 0 ? (
        <div className="flex-1 flex items-center text-xs text-white/60 bg-white/5 border border-white/10 rounded-xl p-4">
          You have no unrated completed transactions right now. Ratings become available once both parties confirm completion.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {pendingRatings.map((item) => (
            <div
              key={`${item.transactionType}:${item.transactionId}`}
              className="bg-white/5 border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-sm font-bold text-white truncate">
                    {item.counterpart?.name}
                  </p>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                    {item.counterpart?.role}
                  </span>
                </div>
                <p className="text-xs text-primary-300 font-semibold truncate mt-0.5">
                  {item.title}
                </p>
                <p className="text-[11px] text-white/50 mt-0.5">
                  {item.transactionType} • {item.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenRate({
                    transactionId: item.transactionId,
                    transactionType: item.transactionType,
                    receiverName: item.counterpart?.name,
                    receiverRole: item.counterpart?.role,
                    contextTitle: item.title,
                  })
                }
                className="shrink-0 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-bold shadow-md transition flex items-center gap-1.5 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-white" />
                <span>Rate</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingRatingsBanner;
