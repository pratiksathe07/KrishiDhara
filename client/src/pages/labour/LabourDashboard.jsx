import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../components/ui/LanguageSwitcher";
import DashboardBrand from "../../components/ui/DashboardBrand";
import ProfileAvatar from "../../components/ProfileAvatar";
import ProfileDropdown from "../../components/ProfileDropdown";
import GetJob from "./GetJob";
import LabourProfileView from "./LabourProfileView";
import LabourTransactionsPanel from "./LabourTransactionsPanel";
import HelpSupportPage from "../support/HelpSupportPage";
import RatingSummaryCard from "../../components/ratings/RatingSummaryCard";
import PendingRatingsBanner from "../../components/ratings/PendingRatingsBanner";
import StarRatingModal from "../../components/ratings/StarRatingModal";
import DashboardBackground from "../../components/ui/DashboardBackground";
import { getAllLabourRequirements } from "../../services/labourRequirementService";
import { getMyRatingSummary, getEligibleRatings } from "../../services/ratingService";
import { getMyLabourHirings } from "../../services/labourHiringService";
import { Briefcase, ArrowRight, MapPin, Calendar, Users, Phone, MessageCircleQuestion } from "lucide-react";

const getNavItems = (t) => [
  { id: "dashboard", icon: "🏠", label: t('dashboard.navDashboard') },
  { id: "get-job", icon: "💼", label: t('dashboard.navGetJob', 'Get Job') },
  { id: "my-jobs", icon: "⭐", label: "My Jobs & Ratings" },
  {
    id: "help-support",
    icon: <MessageCircleQuestion className="w-[18px] h-[18px] text-primary-400 shrink-0 block" />,
    label: "Help & Support",
  },
];

const LabourDashboard = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeJobsCount, setActiveJobsCount] = useState(0);
  const [recentJobs, setRecentJobs] = useState([]);
  const [completedJobsCount, setCompletedJobsCount] = useState(0);
  const [ratingSummary, setRatingSummary] = useState(null);
  const [pendingRatings, setPendingRatings] = useState([]);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [rateTarget, setRateTarget] = useState(null);
  const navItems = getNavItems(t);

  const loadWorkerStats = () => {
    setLoadingRatings(true);
    Promise.all([getMyRatingSummary(), getEligibleRatings(), getMyLabourHirings()])
      .then(([sumRes, eligRes, hireRes]) => {
        if (sumRes.data?.success) setRatingSummary(sumRes.data.data);
        if (eligRes.data?.success) setPendingRatings(eligRes.data.data?.pendingRatings || []);
        if (hireRes.data?.success) {
          const list = hireRes.data.data?.hirings || [];
          setCompletedJobsCount(list.filter((h) => h.status === "Completed").length);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingRatings(false));
  };

  useEffect(() => {
    let isMounted = true;
    getAllLabourRequirements({ status: "active", limit: 3 })
      .then((res) => {
        if (isMounted && res.data?.success) {
          setActiveJobsCount(res.data.data.total || res.data.data.requirements?.length || 0);
          setRecentJobs(res.data.data.requirements?.slice(0, 3) || []);
        }
      })
      .catch(() => {});

    loadWorkerStats();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <DashboardBackground overlayClassName="bg-gradient-to-br from-[#07110b]/82 via-[#102015]/68 to-[#07110b]/88">
      {/* Header — glassmorphism */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-black/35 border-b border-white/15 shadow-lg">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          <DashboardBrand roleLabel={t('register.labour')} />
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSwitcher />
            <ProfileDropdown
              role="labour"
              roleLabel={t('register.labour', 'Worker')}
              profileSubtitle="Personal Details & Skills"
              onProfileClick={() => {
                setActiveTab("profile");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>
        </div>
      </header>

      {/* Page body */}
      <div className="relative z-10 flex flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 gap-5">
        {/* Sidebar — floating glass card */}
        <aside className="hidden md:flex flex-col w-56 shrink-0 gap-1.5 backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-3 h-fit shadow-xl sticky top-20">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 w-full text-left cursor-pointer ${
                  isActive
                    ? "bg-primary-500/25 text-primary-300 border border-primary-400/35 shadow-sm"
                    : "text-white/75 hover:bg-white/15 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>{item.label}
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          {/* Mobile tab bar */}
          <div className="flex md:hidden gap-2 pb-3 mb-4 overflow-x-auto scrollbar-hide">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-primary-500/30 text-primary-200 border border-primary-400/40"
                      : "bg-black/35 text-white/75 border border-white/15 hover:bg-white/15"
                  }`}
                >
                  <span>{item.icon}</span>{item.label}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "profile" ? (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <LabourProfileView
                  user={user}
                  onBack={() => setActiveTab("dashboard")}
                  onNavigateTab={setActiveTab}
                />
              </motion.div>
            ) : activeTab === "get-job" ? (
              <motion.div
                key="get-job"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <GetJob user={user} />
              </motion.div>
            ) : activeTab === "my-jobs" ? (
              <motion.div
                key="my-jobs"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <LabourTransactionsPanel />
              </motion.div>
            ) : activeTab === "help-support" ? (
              <motion.div
                key="help-support"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <HelpSupportPage />
              </motion.div>
            ) : (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                {/* Welcome banner — agricultural glass gradient */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="relative overflow-hidden rounded-2xl backdrop-blur-xl bg-gradient-to-r from-emerald-900/65 via-green-800/50 to-amber-900/45 p-5 sm:p-6 text-white shadow-xl border border-emerald-400/25"
                >
                  <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary-400/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="relative z-10">
                    <h1 className="text-xl sm:text-2xl font-bold mb-1 tracking-tight drop-shadow">
                      {t('dashboard.welcome')}, {user?.firstName}! 👋
                    </h1>
                    <p className="text-emerald-100/90 text-sm font-medium">
                      {t('dashboard.labourBanner')}
                    </p>
                  </div>
                </motion.div>

                {/* Stats grid — balanced 3-column glass cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      icon: "💼",
                      label: t('dashboard.navGetJob', 'Get Job'),
                      value: String(activeJobsCount),
                      highlight: true,
                      onClick: () => setActiveTab("get-job"),
                      action: "Get Job →",
                    },
                    {
                      icon: "✅",
                      label: t('dashboard.completed'),
                      value: String(completedJobsCount),
                      onClick: () => setActiveTab("my-jobs"),
                    },
                    {
                      icon: "⭐",
                      label: t('dashboard.rating'),
                      value: ratingSummary?.totalRatings
                        ? `${ratingSummary.averageRating.toFixed(1)}/5`
                        : "—",
                      highlight: true,
                      onClick: () => setActiveTab("my-jobs"),
                    },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: i * 0.1 }}
                      onClick={stat.onClick}
                      className={`backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 flex flex-col gap-2 shadow-xl transition-all duration-300 ${
                        stat.onClick
                          ? "hover:border-primary-400/45 hover:bg-black/45 hover:scale-[1.02] cursor-pointer"
                          : "cursor-default hover:bg-black/45"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{stat.icon}</span>
                        {stat.action && (
                          <span className="text-[11px] font-bold text-primary-400">
                            {stat.action}
                          </span>
                        )}
                      </div>
                      <p className={`text-2xl font-bold ${stat.highlight ? "text-primary-400" : "text-white"}`}>
                        {stat.value}
                      </p>
                      <p className="text-xs text-white/65 font-semibold">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Ratings Summary & Eligible Unrated Jobs */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                  <div className="xl:col-span-7">
                    <RatingSummaryCard
                      summary={ratingSummary}
                      loading={loadingRatings}
                      title="Your Worker Ratings"
                    />
                  </div>
                  <div className="xl:col-span-5">
                    <PendingRatingsBanner
                      pendingRatings={pendingRatings}
                      loading={loadingRatings}
                      onOpenRate={setRateTarget}
                    />
                  </div>
                </div>

                <StarRatingModal
                  isOpen={Boolean(rateTarget)}
                  onClose={() => setRateTarget(null)}
                  target={rateTarget}
                  onSuccess={loadWorkerStats}
                />

                {/* Recent Farm Work Section */}
                {recentJobs.length > 0 && (
                  <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-primary-400" />
                        <h2 className="text-base font-bold text-white">
                          Latest Jobs Posted by Farmers
                        </h2>
                      </div>
                      <button
                        onClick={() => setActiveTab("get-job")}
                        className="text-xs font-bold text-primary-300 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>View All</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {recentJobs.map((job) => (
                        <div
                          key={job._id}
                          className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between hover:border-primary-400/40 transition"
                        >
                          <div>
                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 mb-2 inline-block">
                              {job.workType}
                            </span>
                            <h4 className="text-sm font-bold text-white line-clamp-1 mb-1">
                              {job.title}
                            </h4>
                            <p className="text-xs font-black text-emerald-300 mb-2">
                              ₹{job.wagePerDay} <span className="text-[10px] text-white/50 font-normal">/day</span>
                            </p>
                          </div>

                          {job.farmerId?.mobile && (
                            <a
                              href={`tel:${job.farmerId.mobile}`}
                              className="text-xs font-bold bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white py-1.5 px-3 rounded-xl text-center flex items-center justify-center gap-1 shadow-sm"
                            >
                              <Phone className="w-3 h-3" />
                              <span>Call Farmer</span>
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Profile info — glass card */}
                <motion.div
                  id="profile-section"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <h2 className="text-base font-bold text-white">{t('dashboard.yourProfile')}</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("profile")}
                      className="text-xs text-primary-300 hover:text-white bg-primary-500/20 hover:bg-primary-500/35 px-3.5 py-1.5 rounded-xl border border-primary-400/30 transition flex items-center gap-1.5 font-semibold shadow-sm cursor-pointer"
                    >
                      <span>View Full Profile →</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-4 pb-4 mb-4 border-b border-white/10">
                    <div className="shrink-0">
                      <ProfileAvatar />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-white">{user?.firstName} {user?.lastName}</h3>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                          {t('register.labour', 'Worker')}
                        </span>
                      </div>
                      <p className="text-xs text-white/60 font-medium mt-0.5">{user?.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm">
                    <div>
                      <p className="text-white/55 text-xs font-semibold mb-0.5">{t('dashboard.fullName')}</p>
                      <p className="font-semibold text-white truncate">{user?.firstName} {user?.lastName}</p>
                    </div>
                    <div>
                      <p className="text-white/55 text-xs font-semibold mb-0.5">{t('login.emailLabel')}</p>
                      <p className="font-semibold text-white truncate">{user?.email}</p>
                    </div>
                    <div>
                      <p className="text-white/55 text-xs font-semibold mb-0.5">{t('register.mobileNumber')}</p>
                      <p className="font-semibold text-white">{user?.mobile}</p>
                    </div>
                    {user?.labourProfile && (
                      <>
                        <div>
                          <p className="text-white/55 text-xs font-semibold mb-0.5">{t('dashboard.experience')}</p>
                          <p className="font-semibold text-white">
                            {user.labourProfile.experienceYears} {user.labourProfile.experienceYears === 1 ? t('dashboard.yearExp') : t('dashboard.yearsExp')}
                          </p>
                        </div>
                        <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-white/10">
                          <p className="text-white/55 text-xs font-semibold mb-1.5">{t('dashboard.skills')}</p>
                          <div className="flex flex-wrap gap-2">
                            {user.labourProfile.skills.length > 0
                              ? user.labourProfile.skills.map((s) => (
                                  <span key={s} className="kd-pill-green">{s}</span>
                                ))
                              : <span className="text-xs text-white/45">{t('dashboard.noSkillsAdded')}</span>
                            }
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </DashboardBackground>
  );
};

export default LabourDashboard;
