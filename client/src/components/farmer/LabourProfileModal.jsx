import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  X,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Award,
  IndianRupee,
  Clock,
  Calendar,
  User,
} from "lucide-react";
import { getProfileImageUrl } from "../ProfileAvatar";
import { getUserRatingSummary } from "../../services/ratingService";
import RatingSummaryCard from "../ratings/RatingSummaryCard";
import InlineStarBadge from "../ratings/InlineStarBadge";

/**
 * Detailed modal showing full database profile and contact options for a registered labourer.
 */
const LabourProfileModal = ({ isOpen, onClose, labour }) => {
  const { t } = useTranslation();
  const [ratingSummary, setRatingSummary] = useState(null);
  const [loadingRatings, setLoadingRatings] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [labour?._id, isOpen]);

  useEffect(() => {
    if (!isOpen || !labour?._id) return;

    let mounted = true;
    setLoadingRatings(true);
    setRatingSummary(labour.ratingSummary || null);

    getUserRatingSummary(labour._id)
      .then((res) => {
        if (mounted && res.data?.success) {
          setRatingSummary(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingRatings(false);
      });

    return () => {
      mounted = false;
    };
  }, [isOpen, labour]);

  // Lock background scroll & close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !labour) return null;

  const fullName = `${labour.firstName || ""} ${labour.lastName || ""}`.trim() || "Agricultural Worker";
  const initials = `${labour.firstName?.[0] || "?"}${labour.lastName?.[0] || ""}`.toUpperCase();
  const photoUrl = getProfileImageUrl(labour.profilePicture);
  const lp = labour.labourProfile || {};
  const skills = lp.skills || [];
  const exp = lp.experienceYears;

  const structuredLocation = [lp.village, lp.taluka, lp.district, lp.state]
    .filter(Boolean)
    .join(", ");
  const displayAddress = labour.address || structuredLocation || "";

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="labour-profile-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-[#0e1d13]/95 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-7 text-white max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-white font-bold text-2xl shrink-0 shadow-lg border border-white/20 overflow-hidden">
              {photoUrl && !imgError ? (
                <img
                  src={photoUrl}
                  alt={fullName}
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                initials
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="labour-profile-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-white truncate"
                >
                  {fullName}
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                  {t("register.labour", "Worker")}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <InlineStarBadge ratingSummary={ratingSummary || labour.ratingSummary} />
                {exp !== undefined && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-300 bg-primary-500/15 border border-primary-400/30 px-2.5 py-0.5 rounded-full">
                    <Briefcase className="w-3 h-3" />
                    {exp} {exp === 1 ? t("dashboard.yearExp") : t("dashboard.yearsExp")}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
            aria-label="Close labour profile"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Details Grid */}
        <div className="py-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <p className="text-xs text-white/55 font-semibold flex items-center gap-1.5 mb-1">
                <User className="w-3.5 h-3.5 text-primary-400" />
                <span>{t("dashboard.fullName", "Full Name")}</span>
              </p>
              <p className="font-bold text-white">{fullName}</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <p className="text-xs text-white/55 font-semibold flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5 text-primary-400" />
                <span>{t("register.mobileNumber", "Mobile Number")}</span>
              </p>
              <p className="font-bold text-white">
                {labour.mobile ? `+91 ${labour.mobile}` : "—"}
              </p>
            </div>

            {labour.email && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                <p className="text-xs text-white/55 font-semibold flex items-center gap-1.5 mb-1">
                  <Mail className="w-3.5 h-3.5 text-primary-400" />
                  <span>{t("login.emailLabel", "Email Address")}</span>
                </p>
                <p className="font-bold text-white truncate">{labour.email}</p>
              </div>
            )}

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
              <p className="text-xs text-white/55 font-semibold flex items-center gap-1.5 mb-1">
                <Award className="w-3.5 h-3.5 text-primary-400" />
                <span>{t("dashboard.experience", "Experience")}</span>
              </p>
              <p className="font-bold text-white">
                {exp !== undefined
                  ? `${exp} ${exp === 1 ? t("dashboard.yearExp") : t("dashboard.yearsExp")}`
                  : "Not specified"}
              </p>
            </div>

            {(lp.expectedWage !== undefined && lp.expectedWage !== null) && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                <p className="text-xs text-white/55 font-semibold flex items-center gap-1.5 mb-1">
                  <IndianRupee className="w-3.5 h-3.5 text-primary-400" />
                  <span>Expected Daily Wage</span>
                </p>
                <p className="font-bold text-emerald-300">₹{lp.expectedWage} / day</p>
              </div>
            )}

            {lp.availability && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5">
                <p className="text-xs text-white/55 font-semibold flex items-center gap-1.5 mb-1">
                  <Clock className="w-3.5 h-3.5 text-primary-400" />
                  <span>Availability</span>
                </p>
                <p className="font-bold text-white capitalize">{lp.availability}</p>
              </div>
            )}

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 sm:col-span-2">
              <p className="text-xs text-white/55 font-semibold flex items-center gap-1.5 mb-1">
                <MapPin className="w-3.5 h-3.5 text-primary-400" />
                <span>Address &amp; Location</span>
              </p>
              <p className="font-bold text-white">
                {displayAddress || "Location details not provided"}
              </p>
              {structuredLocation && labour.address && structuredLocation !== labour.address && (
                <p className="text-xs text-white/60 mt-0.5">{structuredLocation}</p>
              )}
            </div>

            {labour.createdAt && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 sm:col-span-2">
                <p className="text-xs text-white/55 font-semibold flex items-center gap-1.5 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-primary-400" />
                  <span>Registered Member Since</span>
                </p>
                <p className="font-bold text-white">
                  {new Date(labour.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            )}
          </div>

          {/* All Registered Agricultural Skills */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/65 mb-2.5">
              All Registered Agricultural Skills ({skills.length})
            </h3>
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="kd-pill-green">
                    {t(`skills.${skill}`, skill)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/50 italic">No agricultural skills listed.</p>
            )}
          </div>

          {/* Received Ratings Summary */}
          <RatingSummaryCard
            summary={ratingSummary}
            loading={loadingRatings}
            title="Worker Rating Summary"
          />
        </div>

        {/* Footer Contact & Close Actions */}
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {labour.mobile && (
              <a
                href={`tel:${labour.mobile}`}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-primary-500/25 flex items-center gap-2 transition"
              >
                <Phone className="w-4 h-4" />
                <span>{t("dashboard.contact", "Contact")} ({labour.mobile})</span>
              </a>
            )}
            {labour.email && (
              <a
                href={`mailto:${labour.email}`}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition"
              >
                <Mail className="w-4 h-4 text-primary-300" />
                <span>Send Email</span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/85 text-xs sm:text-sm font-semibold transition cursor-pointer ml-auto"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

export default LabourProfileModal;
