import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Package,
  CheckCircle2,
  XCircle,
  Star,
  Clock,
  RefreshCw,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getMyPurchaseTransactions,
  respondToPurchaseTransaction,
  initiatePurchaseCompletion,
  confirmPurchaseCompletion,
  cancelPurchaseTransaction,
} from "../../services/purchaseTransactionService";
import { getMyRatingSummary, getEligibleRatings } from "../../services/ratingService";
import RatingSummaryCard from "../../components/ratings/RatingSummaryCard";
import PendingRatingsBanner from "../../components/ratings/PendingRatingsBanner";
import StarRatingModal from "../../components/ratings/StarRatingModal";
import InlineStarBadge from "../../components/ratings/InlineStarBadge";
import StatusBadge from "../../components/ratings/StatusBadge";

const DealerTransactionsPanel = () => {
  const [transactions, setTransactions] = useState([]);
  const [ratingSummary, setRatingSummary] = useState(null);
  const [pendingRatings, setPendingRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [rateTarget, setRateTarget] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, rRes, eRes] = await Promise.all([
        getMyPurchaseTransactions(),
        getMyRatingSummary(),
        getEligibleRatings(),
      ]);
      setTransactions(pRes.data?.data?.transactions || []);
      setRatingSummary(rRes.data?.data || null);
      setPendingRatings(eRes.data?.data?.pendingRatings || []);
    } catch (err) {
      toast.error(err.message || "Failed to load purchase transactions and ratings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const runAction = async (id, fn) => {
    setBusyId(id);
    try {
      const res = await fn();
      toast.success(res.data?.message || "Updated successfully.");
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="backdrop-blur-xl bg-gradient-to-r from-indigo-900/55 via-slate-800/55 to-emerald-950/45 border border-indigo-300/20 rounded-2xl p-5 text-white shadow-xl flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Purchase Deals &amp; Ratings</h1>
          <p className="text-blue-100/85 text-xs sm:text-sm mt-1">
            Accept farmer crop requests, mutually confirm completed purchases, and rate farmers (1–5 stars).
          </p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold flex items-center gap-2 cursor-pointer transition"
        >
          <RefreshCw className={`w-4 h-4 text-primary-300 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </motion.div>

      {/* Dealer Received Ratings & Eligible Unrated Purchases */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-7">
          <RatingSummaryCard summary={ratingSummary} loading={loading} title="Your Dealer Rating Summary" />
        </div>
        <div className="xl:col-span-5">
          <PendingRatingsBanner
            pendingRatings={pendingRatings}
            loading={loading}
            onOpenRate={setRateTarget}
          />
        </div>
      </div>

      {/* Crop Purchase Transactions List */}
      <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl text-white space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-400" />
            <h2 className="text-base sm:text-lg font-bold">Farmer Crop Purchase Requests</h2>
          </div>
          <span className="text-xs text-white/60 font-semibold">{transactions.length} transactions</span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-white/60">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <p className="text-xs text-white/60 bg-white/5 border border-white/10 rounded-xl p-4">
            No farmer purchase requests yet. Active crop purchase requirements appear to farmers automatically.
          </p>
        ) : (
          <div className="space-y-3">
            {transactions.map((p) => {
              const farmer = p.farmerId || {};
              const farmerName = `${farmer.firstName || "Farmer"} ${farmer.lastName || ""}`.trim();
              const isBusy = busyId === p._id;

              return (
                <div
                  key={p._id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-white text-sm">{farmerName}</p>
                      <InlineStarBadge ratingSummary={p.farmerRatingSummary} />
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="text-xs text-primary-300 font-semibold">
                      {p.crop} • {p.quantity} {p.quantityUnit} @ ₹{p.agreedPrice} {p.priceUnit}
                    </p>
                    {farmer.mobile && (
                      <p className="text-[11px] text-white/55">Mobile: {farmer.mobile}</p>
                    )}
                    {p.status === "Completed Pending Confirmation" && (
                      <p className="text-[11px] text-purple-300 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {p.dealerConfirmedCompletion
                          ? "You confirmed purchase completion. Waiting for farmer confirmation."
                          : "Farmer marked purchase completed. Please confirm completion."}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {p.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            runAction(p._id, () =>
                              respondToPurchaseTransaction(p._id, { action: "accept" })
                            )
                          }
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>Accept Deal</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            runAction(p._id, () =>
                              respondToPurchaseTransaction(p._id, { action: "reject" })
                            )
                          }
                          className="px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-400/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    {p.status === "Accepted" && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(p._id, () => initiatePurchaseCompletion(p._id))}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>Mark Purchase Completed</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(p._id, () => cancelPurchaseTransaction(p._id))}
                          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/75 text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {p.status === "Completed Pending Confirmation" && !p.dealerConfirmedCompletion && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => runAction(p._id, () => confirmPurchaseCompletion(p._id))}
                        className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>Confirm Purchase Completion</span>
                      </button>
                    )}

                    {p.status === "Completed" &&
                      (p.hasRated ? (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 text-xs font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>Rated ({p.myRating}/5)</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setRateTarget({
                              transactionId: p._id,
                              transactionType: "Purchase",
                              receiverName: farmerName,
                              receiverRole: "farmer",
                              contextTitle: `${p.crop} (${p.quantity} ${p.quantityUnit})`,
                            })
                          }
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Rate Farmer</span>
                        </button>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Star-Only Rating Modal */}
      <StarRatingModal
        isOpen={Boolean(rateTarget)}
        onClose={() => setRateTarget(null)}
        target={rateTarget}
        onSuccess={loadAll}
      />
    </div>
  );
};

export default DealerTransactionsPanel;
