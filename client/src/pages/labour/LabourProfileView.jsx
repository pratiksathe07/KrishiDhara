import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import ProfileAvatar from "../../components/ProfileAvatar";
import EditProfileModal from "../../components/EditProfileModal";
import RatingSummaryCard from "../../components/ratings/RatingSummaryCard";
import { getMyRatingSummary } from "../../services/ratingService";
import { User, Mail, Phone, Award, Briefcase, ArrowLeft, Edit3 } from "lucide-react";

const LabourProfileView = ({ user, onBack, onNavigateTab }) => {
  const { t } = useTranslation();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [ratingSummary, setRatingSummary] = useState(null);
  const [loadingRating, setLoadingRating] = useState(true);

  useEffect(() => {
    let mounted = true;
    getMyRatingSummary()
      .then((res) => {
        if (mounted && res.data?.success) setRatingSummary(res.data.data);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingRating(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Navigation Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-white/60 font-medium">
          <button
            type="button"
            onClick={onBack}
            className="hover:text-white transition font-semibold cursor-pointer"
          >
            {t("dashboard.navDashboard", "Dashboard")}
          </button>
          <span>/</span>
          <span className="text-white font-semibold">
            {t("dashboard.navMyProfile", "My Profile")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="text-xs text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5 font-semibold shadow-md shadow-primary-500/25 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={onBack}
            className="text-xs text-white/85 hover:text-white bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-xl border border-white/15 transition flex items-center gap-1.5 font-semibold shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t("dashboard.backToDashboard", "Back to Dashboard")}</span>
          </button>
        </div>
      </div>

      {/* Main Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-3xl p-6 sm:p-8 shadow-xl text-white"
      >
        {/* Header with Avatar and Basic Info */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="shrink-0">
              <ProfileAvatar />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {user?.firstName} {user?.lastName}
                </h1>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                  {t("register.labour", "Worker")}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary-500/20 text-primary-300 border border-primary-400/30 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary-400 animate-pulse"></span>
                  {t("dashboard.active", "Active")}
                </span>
              </div>
              <p className="text-sm text-white/65 font-medium">
                Worker Profile & Agricultural Skills
              </p>
            </div>
          </div>

          <div className="bg-white/5 border border-white/15 rounded-2xl px-4 py-3 self-start md:self-auto flex items-center gap-4">
            <div className="text-center">
              <p className="text-xs text-white/55 font-medium">{t("dashboard.experience", "Experience")}</p>
              <p className="text-base font-bold text-white">
                {user?.labourProfile?.experienceYears || 0} {user?.labourProfile?.experienceYears === 1 ? "yr" : "yrs"}
              </p>
            </div>
            <div className="h-8 w-px bg-white/15" />
            <div className="text-center">
              <p className="text-xs text-white/55 font-medium">{t("dashboard.skills", "Skills")}</p>
              <p className="text-base font-bold text-primary-400">
                {user?.labourProfile?.skills?.length || 0}
              </p>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-white/55 text-xs font-semibold mb-1">
              <User className="w-3.5 h-3.5 text-primary-400" />
              <span>{t("dashboard.fullName", "Full Name")}</span>
            </div>
            <p className="text-sm font-bold text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-white/55 text-xs font-semibold mb-1">
              <Mail className="w-3.5 h-3.5 text-primary-400" />
              <span>{t("login.emailLabel", "Email Address")}</span>
            </div>
            <p className="text-sm font-bold text-white truncate">
              {user?.email || "—"}
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-white/55 text-xs font-semibold mb-1">
              <Phone className="w-3.5 h-3.5 text-primary-400" />
              <span>{t("register.mobileNumber", "Mobile Number")}</span>
            </div>
            <p className="text-sm font-bold text-white truncate">
              {user?.mobile || "—"}
            </p>
          </div>

          {user?.labourProfile && (
            <>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-white/55 text-xs font-semibold mb-1">
                  <Award className="w-3.5 h-3.5 text-primary-400" />
                  <span>{t("dashboard.experience", "Experience")}</span>
                </div>
                <p className="text-sm font-bold text-white">
                  {user.labourProfile.experienceYears}{" "}
                  {user.labourProfile.experienceYears === 1
                    ? t("dashboard.yearExp", "year experience")
                    : t("dashboard.yearsExp", "years experience")}
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:col-span-2">
                <div className="flex items-center gap-2 text-white/55 text-xs font-semibold mb-2">
                  <Briefcase className="w-3.5 h-3.5 text-primary-400" />
                  <span>{t("dashboard.skills", "Registered Skills")}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {user.labourProfile.skills && user.labourProfile.skills.length > 0 ? (
                    user.labourProfile.skills.map((skill) => (
                      <span
                        key={skill}
                        className="kd-pill-green"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-white/45">
                      {t("dashboard.noSkillsAdded", "No skills added")}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* Worker Rating Summary */}
      <RatingSummaryCard summary={ratingSummary} loading={loadingRating} title="Your Received Ratings" />

      {/* Quick Action Shortcut */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
      >
        <button
          type="button"
          onClick={() => onNavigateTab && onNavigateTab("get-job")}
          className="w-full p-5 backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl text-left hover:border-primary-400/45 hover:bg-black/45 transition-all flex items-center justify-between group cursor-pointer shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-500/20 border border-primary-400/30 flex items-center justify-center text-lg">
              💼
            </div>
            <div>
              <p className="text-sm font-bold text-white group-hover:text-primary-300 transition">
                {t("dashboard.navGetJob", "Browse & Get Jobs")}
              </p>
              <p className="text-xs text-white/60">
                View latest farm work posted by local farmers
              </p>
            </div>
          </div>
          <span className="text-primary-400 font-bold text-sm group-hover:translate-x-1 transition">
            →
          </span>
        </button>
      </motion.div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />
    </div>
  );
};

export default LabourProfileView;
