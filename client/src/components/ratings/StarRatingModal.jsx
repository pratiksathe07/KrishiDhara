import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Star, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { submitRating } from "../../services/ratingService";

const STAR_LABELS = {
  1: "1 Star – Poor",
  2: "2 Stars – Fair",
  3: "3 Stars – Good",
  4: "4 Stars – Very Good",
  5: "5 Stars – Excellent",
};

/**
 * Star-Only Rating Modal (1 to 5 stars).
 * Strictly contains star selection only — no written reviews, comments, or textareas.
 */
const StarRatingModal = ({ isOpen, onClose, target, onSuccess }) => {
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSelectedRating(0);
      setHoverRating(0);
      setError("");
    }
  }, [isOpen, target?.transactionId]);

  // Prevent background scrolling & support Escape key while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose, submitting]);

  if (!isOpen || !target) return null;

  const activeStar = hoverRating || selectedRating;

  const handleSubmit = async () => {
    if (selectedRating < 1 || selectedRating > 5) {
      setError("Please select between 1 and 5 stars.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await submitRating({
        transactionId: target.transactionId,
        transactionType: target.transactionType,
        rating: selectedRating,
      });
      toast.success("Thank you! Your star rating has been saved.");
      onSuccess?.(res.data?.data, selectedRating, target);
      onClose();
    } catch (err) {
      const msg = err.message || "Failed to submit rating.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="star-rating-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#0e1d13]/95 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-7 text-white"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary-300 bg-primary-500/20 border border-primary-400/30 px-2.5 py-0.5 rounded-full">
              {target.transactionType === "Hiring" ? "Work Completed" : "Purchase Completed"}
            </span>
            <h2 id="star-rating-modal-title" className="text-xl font-extrabold text-white mt-2">
              Rate {target.receiverName || "Participant"}
            </h2>
            {target.receiverRole && (
              <p className="text-xs text-white/60 font-medium capitalize mt-0.5">
                {target.receiverRole} {target.contextTitle ? `• ${target.contextTitle}` : ""}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => !submitting && onClose()}
            disabled={submitting}
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer disabled:opacity-50"
            aria-label="Close rating modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive 5 Stars */}
        <div className="py-7 text-center">
          <p className="text-xs font-semibold text-white/70 mb-4">
            Select a rating from 1 to 5 stars
          </p>

          <div
            className="flex items-center justify-center gap-2 sm:gap-3"
            onMouseLeave={() => setHoverRating(0)}
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const isHighlighted = star <= activeStar;
              return (
                <button
                  key={star}
                  type="button"
                  disabled={submitting}
                  onMouseEnter={() => setHoverRating(star)}
                  onClick={() => {
                    setSelectedRating(star);
                    setError("");
                  }}
                  aria-label={STAR_LABELS[star]}
                  className={`p-2 rounded-2xl transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400/60 disabled:cursor-not-allowed ${
                    isHighlighted
                      ? "bg-amber-400/15 scale-110"
                      : "bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <Star
                    className={`w-9 h-9 sm:w-10 sm:h-10 transition-all duration-150 ${
                      isHighlighted
                        ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.45)]"
                        : "text-white/30"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Selected / Hovered Label */}
          <div className="mt-5 min-h-[28px] flex items-center justify-center">
            {activeStar > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-300 bg-amber-500/15 border border-amber-400/30 px-4 py-1 rounded-full">
                {STAR_LABELS[activeStar]}
              </span>
            ) : (
              <span className="text-xs text-white/50 font-medium">
                Tap a star to choose your rating
              </span>
            )}
          </div>

          {error && (
            <p className="mt-3 text-xs font-semibold text-red-400 bg-red-500/15 border border-red-400/30 rounded-xl px-3 py-2" role="alert">
              {error}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/85 text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={selectedRating < 1 || submitting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold shadow-lg shadow-primary-500/25 transition flex items-center gap-2 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? "Submitting..." : "Submit Rating"}</span>
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

export default StarRatingModal;
