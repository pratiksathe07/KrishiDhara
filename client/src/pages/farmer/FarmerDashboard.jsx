import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import HireLabour from "./HireLabour";
import ViewDealers from "./ViewDealers";
import DealerRequirements from "./DealerRequirements";
import { getActiveDealerRequirements } from "../../services/dealerService";
import { getMyLabourRequirements } from "../../services/labourRequirementService";
import { getMyRatingSummary, getEligibleRatings } from "../../services/ratingService";
import { getMyLabourHirings } from "../../services/labourHiringService";
import FarmerPostFeed from "./FarmerPostFeed";
import FarmerProfileView from "./FarmerProfileView";
import FarmerTransactionsPanel from "./FarmerTransactionsPanel";
import HelpSupportPage from "../support/HelpSupportPage";
import RatingSummaryCard from "../../components/ratings/RatingSummaryCard";
import PendingRatingsBanner from "../../components/ratings/PendingRatingsBanner";
import StarRatingModal from "../../components/ratings/StarRatingModal";
import { useTranslation } from "react-i18next";
import { MessageCircleQuestion } from "lucide-react";
import LanguageSwitcher from "../../components/ui/LanguageSwitcher";
import DashboardBrand from "../../components/ui/DashboardBrand";
import ProfileAvatar from "../../components/ProfileAvatar";
import ProfileDropdown from "../../components/ProfileDropdown";
import DashboardBackground from "../../components/ui/DashboardBackground";

const getNavItems = (t) => [
  { id: "dashboard",           icon: "🏠", label: t('dashboard.navDashboard') },
  { id: "labour-requirements", icon: "📢", label: t('dashboard.navLabourRequirements', 'Post') },
  { id: "transactions",        icon: "⭐", label: "Work & Ratings" },
  { id: "labour",              icon: "👷", label: t('dashboard.navHireLabour') },
  { id: "requirements",        icon: "📋", label: t('dashboard.dealerRequirements', 'Dealer Requirements') },
  { id: "dealers",             icon: "🏪", label: t('dashboard.navDealers') },
  {
    id: "help-support",
    icon: <MessageCircleQuestion className="w-[18px] h-[18px] text-primary-400 shrink-0 block" />,
    label: "Help & Support",
  },
];

// ─── Dashboard home tab content ──────────────────────────────────────────────
const DashboardHome = ({ user, onNavigateTab }) => {
  const { t } = useTranslation();
  const [requirementsCount, setRequirementsCount] = useState(0);
  const [labourReqCount, setLabourReqCount] = useState(0);
  const [hiredCount, setHiredCount] = useState(0);
  const [ratingSummary, setRatingSummary] = useState(null);
  const [pendingRatings, setPendingRatings] = useState([]);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [rateTarget, setRateTarget] = useState(null);

  const loadRatingData = () => {
    setLoadingRatings(true);
    Promise.all([getMyRatingSummary(), getEligibleRatings()])
      .then(([sumRes, eligRes]) => {
        if (sumRes.data?.success) setRatingSummary(sumRes.data.data);
        if (eligRes.data?.success) setPendingRatings(eligRes.data.data?.pendingRatings || []);
      })
      .catch(() => {})
      .finally(() => setLoadingRatings(false));
  };

  useEffect(() => {
    let isMounted = true;
    getActiveDealerRequirements()
      .then((res) => {
        if (isMounted && res.data?.success) {
          setRequirementsCount(res.data.data.requirements?.length || 0);
        }
      })
      .catch(() => {});

    getMyLabourRequirements()
      .then((res) => {
        if (isMounted && res.data?.success) {
          setLabourReqCount(res.data.data.stats?.active || res.data.data.requirements?.length || 0);
        }
      })
      .catch(() => {});

    getMyLabourHirings()
      .then((res) => {
        if (isMounted && res.data?.success) {
          const list = res.data.data?.hirings || [];
          const activeOrDone = list.filter((h) =>
            ["Accepted", "Completed Pending Confirmation", "Completed"].includes(h.status)
          ).length;
          setHiredCount(activeOrDone);
        }
      })
      .catch(() => {});

    loadRatingData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
  <div className="space-y-4">
    {/* Welcome banner — agricultural emerald glass gradient */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden backdrop-blur-xl bg-gradient-to-r from-emerald-900/65 via-green-800/50 to-teal-900/60 border border-emerald-400/25 rounded-2xl p-5 sm:p-6 text-white shadow-xl"
    >
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary-400/10 rounded-full blur-2xl pointer-events-none" />
      <div className="relative z-10">
        <h1 className="text-xl sm:text-2xl font-bold mb-1 tracking-tight drop-shadow">
          {t('dashboard.welcome')}, {user?.firstName}! 👋
        </h1>
        <p className="text-emerald-100/90 text-sm font-medium">
          {t('dashboard.farmerBanner')}
        </p>
      </div>
    </motion.div>

    {/* Stats grid */}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        {
          icon: "📢",
          label: t('dashboard.navLabourRequirements', 'Post'),
          value: String(labourReqCount),
          highlight: true,
          onClick: () => onNavigateTab && onNavigateTab("labour-requirements"),
        },
        {
          icon: "👷",
          label: t('dashboard.hiredLabour'),
          value: String(hiredCount),
          onClick: () => onNavigateTab && onNavigateTab("transactions"),
        },
        {
          icon: "⭐",
          label: "Average Rating",
          value: ratingSummary?.totalRatings ? `${ratingSummary.averageRating.toFixed(1)}/5` : "—",
          highlight: true,
          onClick: () => onNavigateTab && onNavigateTab("transactions"),
        },
        {
          icon: "📋",
          label: t('dashboard.dealerRequirements', 'Dealer Requirements'),
          value: String(requirementsCount),
          highlight: true,
          onClick: () => onNavigateTab && onNavigateTab("requirements"),
        },
      ].map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.08 }}
          onClick={stat.onClick}
          className={`backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-4 sm:p-5 flex flex-col gap-2 shadow-xl transition-all duration-300 ${
            stat.onClick
              ? "hover:bg-black/45 hover:border-primary-400/45 hover:scale-[1.02] cursor-pointer"
              : "cursor-default hover:bg-black/45 hover:border-white/25"
          }`}
        >
          <span className="text-2xl">{stat.icon}</span>
          <div>
            <p className={`text-2xl font-bold ${stat.highlight ? "text-primary-400" : "text-white"}`}>
              {stat.value}
            </p>
            <p className="text-xs text-white/65 font-medium">{stat.label}</p>
          </div>
        </motion.div>
      ))}
    </div>

    {/* Profile info */}
    <motion.div
      id="profile-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25 }}
      className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-base font-semibold text-white">{t('dashboard.yourProfile')}</h2>
        <button
          type="button"
          onClick={() => onNavigateTab && onNavigateTab("profile")}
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
              {t('register.farmer', 'Farmer')}
            </span>
          </div>
          <p className="text-xs text-white/60 font-medium mt-0.5">{user?.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-sm">
        <div>
          <p className="text-white/55 text-xs mb-0.5">{t('dashboard.fullName')}</p>
          <p className="font-medium text-white">{user?.firstName} {user?.lastName}</p>
        </div>
        <div>
          <p className="text-white/55 text-xs mb-0.5">{t('login.emailLabel')}</p>
          <p className="font-medium text-white">{user?.email}</p>
        </div>
        <div>
          <p className="text-white/55 text-xs mb-0.5">{t('register.mobileNumber')}</p>
          <p className="font-medium text-white">{user?.mobile}</p>
        </div>
        <div>
          <p className="text-white/55 text-xs mb-0.5">{t('dashboard.status')}</p>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-400 animate-pulse"></span>
            {t('dashboard.active')}
          </span>
        </div>
        {user?.farmerProfile && (
          <>
            <div>
              <p className="text-white/55 text-xs mb-0.5">{t('dashboard.location')}</p>
              <p className="font-medium text-white">
                {user.farmerProfile.village}, {user.farmerProfile.taluka}, {user.farmerProfile.district}
              </p>
            </div>
            <div>
              <p className="text-white/55 text-xs mb-0.5">{t('dashboard.gatNo')}</p>
              <p className="font-medium text-white">{user.farmerProfile.gatNo}</p>
            </div>
          </>
        )}
      </div>
    </motion.div>

    {/* ── Section: Received Ratings & Eligible Completed Transactions ── */}
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
      <div className="xl:col-span-7">
        <RatingSummaryCard summary={ratingSummary} loading={loadingRatings} title="Your Farmer Ratings" />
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
      onSuccess={loadRatingData}
    />

    {/* ── Section: Dealer Purchase Requirements ── */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
    >
      <DealerRequirements embedded={true} />
    </motion.div>
  </div>
  );
};

// ─── Placeholder tab ──────────────────────────────────────────────────────────
const ComingSoon = ({ label, icon }) => {
  const { t } = useTranslation();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-16 text-center shadow-xl"
    >
      <p className="text-5xl mb-4">{icon}</p>
      <h2 className="text-white font-bold text-lg mb-2">{label}</h2>
      <p className="text-white/60 text-sm font-medium">{t('dashboard.comingSoon')}</p>
    </motion.div>
  );
};

// ─── Main dashboard ───────────────────────────────────────────────────────────
const FarmerDashboard = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const navItems = getNavItems(t);

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":           return <DashboardHome user={user} onNavigateTab={setActiveTab} />;
      case "profile":             return <FarmerProfileView user={user} onBack={() => setActiveTab("dashboard")} onNavigateTab={setActiveTab} />;
      case "labour-requirements": return <FarmerPostFeed user={user} />;
      case "transactions":        return <FarmerTransactionsPanel />;
      case "requirements":        return <DealerRequirements />;
      case "labour":              return <HireLabour />;
      case "dealers":             return <ViewDealers />;
      case "help-support":        return <HelpSupportPage />;
      default:                    return <DashboardHome user={user} onNavigateTab={setActiveTab} />;
    }
  };

  return (
    <DashboardBackground>
      {/* Header — glassmorphism */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-black/35 border-b border-white/15 shadow-lg">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          <DashboardBrand roleLabel={t('register.farmer')} />
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSwitcher />
            <ProfileDropdown
              role="farmer"
              roleLabel={t('register.farmer', 'Farmer')}
              profileSubtitle="Personal Details & Farm Info"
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
                <span>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Mobile tab bar */}
          <div className="flex md:hidden gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-primary-500/30 text-primary-200 border border-primary-400/40"
                      : "bg-black/35 text-white/75 border border-white/15 hover:bg-white/15"
                  }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Tab content with animation */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </DashboardBackground>
  );
};

export default FarmerDashboard;
