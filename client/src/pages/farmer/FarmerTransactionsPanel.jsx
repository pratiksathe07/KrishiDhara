import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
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
  getMyLabourHirings,
  respondToLabourHiring,
  initiateLabourCompletion,
  confirmLabourCompletion,
  cancelLabourHiring,
} from "../../services/labourHiringService";
import {
  getMyPurchaseTransactions,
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

const FarmerTransactionsPanel = () => {
  const [hirings, setHirings] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [ratingSummary, setRatingSummary] = useState(null);
  const [pendingRatings, setPendingRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [rateTarget, setRateTarget] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [hRes, pRes, rRes, eRes] = await Promise.all([
        getMyLabourHirings(),
        getMyPurchaseTransactions(),
        getMyRatingSummary(),
        getEligibleRatings(),
      ]);
      setHirings(hRes.data?.data?.hirings || []);
      setPurchases(pRes.data?.data?.transactions || []);
      setRatingSummary(rRes.data?.data || null);
      setPendingRatings(eRes.data?.data?.pendingRatings || []);
    } catch (err) {
      toast.error(err.message || "Failed to load transactions and ratings.");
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
        className="backdrop-blur-xl bg-gradient-to-r from-emerald-900/65 via-green-800/50 to-teal-900/60 border border-emerald-400/25 rounded-2xl p-5 text-white shadow-xl flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Work &amp; Deal Completions • Ratings</h1>
          <p className="text-emerald-100/85 text-xs sm:text-sm mt-1">
            Accept labour applications, mutually confirm work or crop deals, and rate participants (1–5 stars).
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

      {/* Farmer Received Ratings & Pending Eligible Ratings */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-7">
          <RatingSummaryCard summary={ratingSummary} loading={loading} title="Your Farmer Rating Summary" />
        </div>
        <div className="xl:col-span-5">
          <PendingRatingsBanner
            pendingRatings={pendingRatings}
            loading={loading}
            onOpenRate={setRateTarget}
          />
        </div>
      </div>

      {/* Section A: Labour Hiring Applications & Mutual Work Completion */}
      <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl text-white space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary-400" />
            <h2 className="text-base sm:text-lg font-bold">Labour Hiring &amp; Completion</h2>
          </div>
          <span className="text-xs text-white/60 font-semibold">{hirings.length} records</span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-white/60">Loading labour hirings...</div>
        ) : hirings.length === 0 ? (
          <p className="text-xs text-white/60 bg-white/5 border border-white/10 rounded-xl p-4">
            No labour applications yet. Post a labour requirement in the Post tab so workers can apply.
          </p>
        ) : (
          <div className="space-y-3">
            {hirings.map((h) => {
              const labour = h.labourId || {};
              const req = h.requirementId || {};
              const labourName = `${labour.firstName || "Worker"} ${labour.lastName || ""}`.trim();
              const isBusy = busyId === h._id;

              return (
                <div
                  key={h._id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-white text-sm">{labourName}</p>
                      <InlineStarBadge ratingSummary={h.labourRatingSummary} />
                      <StatusBadge status={h.status} />
                    </div>
                    <p className="text-xs text-primary-300 font-semibold">
                      {req.title || req.workType || "Farm Work"} • ₹{req.wagePerDay || "—"}/day
                    </p>
                    {labour.mobile && (
                      <p className="text-[11px] text-white/55">Mobile: {labour.mobile}</p>
                    )}
                    {h.status === "Completed Pending Confirmation" && (
                      <p className="text-[11px] text-purple-300 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {h.farmerConfirmedCompletion
                          ? "You confirmed completion. Waiting for labourer confirmation."
                          : "Labourer marked work as completed. Please confirm completion."}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {h.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(h._id, () => respondToLabourHiring(h._id, "accept"))}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>Accept</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(h._id, () => respondToLabourHiring(h._id, "reject"))}
                          className="px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-400/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    {h.status === "Accepted" && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(h._id, () => initiateLabourCompletion(h._id))}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>Mark Work Completed</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(h._id, () => cancelLabourHiring(h._id))}
                          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/75 text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {h.status === "Completed Pending Confirmation" && !h.farmerConfirmedCompletion && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => runAction(h._id, () => confirmLabourCompletion(h._id))}
                        className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>Confirm Work Completion</span>
                      </button>
                    )}

                    {h.status === "Completed" &&
                      (h.hasRated ? (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 text-xs font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>Rated ({h.myRating}/5)</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setRateTarget({
                              transactionId: h._id,
                              transactionType: "Hiring",
                              receiverName: labourName,
                              receiverRole: "labour",
                              contextTitle: req.title || req.workType,
                            })
                          }
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Rate Labourer</span>
                        </button>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section B: Dealer-Farmer Crop Purchase Transactions */}
      <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-6 shadow-xl text-white space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-400" />
            <h2 className="text-base sm:text-lg font-bold">Crop Purchase Transactions</h2>
          </div>
          <span className="text-xs text-white/60 font-semibold">{purchases.length} records</span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-white/60">Loading purchase transactions...</div>
        ) : purchases.length === 0 ? (
          <p className="text-xs text-white/60 bg-white/5 border border-white/10 rounded-xl p-4">
            No purchase transactions yet. Browse Dealer Requirements and click Request Purchase to initiate a deal.
          </p>
        ) : (
          <div className="space-y-3">
            {purchases.map((p) => {
              const dealer = p.dealerId || {};
              const dealerName = `${dealer.firstName || "Dealer"} ${dealer.lastName || ""}`.trim();
              const isBusy = busyId === p._id;

              return (
                <div
                  key={p._id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-white text-sm">{dealerName}</p>
                      <InlineStarBadge ratingSummary={p.dealerRatingSummary} />
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="text-xs text-primary-300 font-semibold">
                      {p.crop} • {p.quantity} {p.quantityUnit} @ ₹{p.agreedPrice} {p.priceUnit}
                    </p>
                    {p.status === "Completed Pending Confirmation" && (
                      <p className="text-[11px] text-purple-300 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {p.farmerConfirmedCompletion
                          ? "You confirmed purchase completion. Waiting for dealer confirmation."
                          : "Dealer marked purchase completed. Please confirm completion."}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {p.status === "Pending" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => runAction(p._id, () => cancelPurchaseTransaction(p._id))}
                        className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/75 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Cancel Request
                      </button>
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

                    {p.status === "Completed Pending Confirmation" && !p.farmerConfirmedCompletion && (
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
                              receiverName: dealerName,
                              receiverRole: "dealer",
                              contextTitle: `${p.crop} (${p.quantity} ${p.quantityUnit})`,
                            })
                          }
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Rate Dealer</span>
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

export default FarmerTransactionsPanel;
