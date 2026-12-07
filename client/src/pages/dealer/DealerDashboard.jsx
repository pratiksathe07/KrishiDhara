import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import DealerHeader from "../../components/dealer/DealerHeader";
import DashboardBackground from "../../components/ui/DashboardBackground";
import DealerPostFeed from "./DealerPostFeed";
import DealerTransactionsPanel from "./DealerTransactionsPanel";
import HelpSupportPage from "../support/HelpSupportPage";
import RatingSummaryCard from "../../components/ratings/RatingSummaryCard";
import PendingRatingsBanner from "../../components/ratings/PendingRatingsBanner";
import StarRatingModal from "../../components/ratings/StarRatingModal";
import { getDealerRequirements } from "../../services/dealerService";
import { getMyRatingSummary, getEligibleRatings } from "../../services/ratingService";
import { getMyPurchaseTransactions } from "../../services/purchaseTransactionService";
import { Plus, MessageCircleQuestion } from "lucide-react";

const getNavItems = (t) => [
  { id: "dashboard", icon: "▦", label: t('dashboard.navDashboard') },
  { id: "post", icon: "📢", label: "Post Crop Need" },
  { id: "deals", icon: "⭐", label: "Deals & Ratings" },
  { id: "profile", icon: "📋", label: "Profile & Registered Crops", href: "/dealer/profile" },
  {
    id: "help-support",
    icon: <MessageCircleQuestion className="w-[18px] h-[18px] text-primary-400 shrink-0 block" />,
    label: "Help & Support",
  },
];

const DealerDashboard = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeListingsCount, setActiveListingsCount] = useState(0);
  const [dealsCount, setDealsCount] = useState(0);
  const [ratingSummary, setRatingSummary] = useState(null);
  const [pendingRatings, setPendingRatings] = useState([]);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [rateTarget, setRateTarget] = useState(null);
  const navItems = getNavItems(t);

  const loadDealerHomeStats = () => {
    setLoadingRatings(true);
    Promise.all([getMyRatingSummary(), getEligibleRatings(), getMyPurchaseTransactions()])
      .then(([sumRes, eligRes, txRes]) => {
        if (sumRes.data?.success) setRatingSummary(sumRes.data.data);
        if (eligRes.data?.success) setPendingRatings(eligRes.data.data?.pendingRatings || []);
        if (txRes.data?.success) {
          setDealsCount(txRes.data.data?.transactions?.length || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingRatings(false));
  };

  useEffect(() => {
    let isMounted = true;
    getDealerRequirements()
      .then((res) => {
        if (isMounted && res.data?.success) {
          setActiveListingsCount(res.data.data.count || res.data.data.requirements?.length || 0);
        }
      })
      .catch(() => {});

    loadDealerHomeStats();

    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  return (
    <DashboardBackground overlayClassName="bg-gradient-to-br from-[#07110b]/78 via-[#0e1b18]/62 to-[#07110b]/85">
      {/* Header — glassmorphism */}
      <DealerHeader showBackToDashboard={false} />

      {/* Page body */}
      <div className="relative z-10 flex flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 gap-5">
        {/* Sidebar — floating glass card matching Reference Screenshot 2 */}
        <aside className="hidden md:flex flex-col w-56 shrink-0 gap-1.5 backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-3 h-fit shadow-xl sticky top-20">
          {navItems.map((item) => {
            if (item.href) {
              return (
                <Link
                  key={item.id}
                  to={item.href}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-white/80 hover:bg-white/15 hover:text-white"
                >
                  <span>{item.icon}</span>{item.label}
                </Link>
              );
            }

            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 w-full text-left cursor-pointer ${
                  isActive
                    ? "bg-primary-500/25 text-primary-300 border border-primary-400/35 shadow-sm font-semibold"
                    : "text-white/80 hover:bg-white/15 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>{item.label}
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {/* Mobile tab bar */}
          <div className="flex md:hidden gap-2 pb-3 mb-4 overflow-x-auto scrollbar-hide">
            {navItems.map((item) => {
              if (item.href) {
                return (
                  <Link
                    key={item.id}
                    to={item.href}
                    className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-black/35 text-white/80 border border-white/15 hover:bg-white/15"
                  >
                    <span>{item.icon}</span>{item.label}
                  </Link>
                );
              }

              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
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
            {activeTab === "post" ? (
              <motion.div
                key="post"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <DealerPostFeed user={user} />
              </motion.div>
            ) : activeTab === "deals" ? (
              <motion.div
                key="deals"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <DealerTransactionsPanel />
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
                {/* Welcome banner — Matching Reference Screenshot 2 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="relative overflow-hidden rounded-2xl backdrop-blur-xl bg-gradient-to-r from-indigo-900/55 via-slate-800/55 to-emerald-950/45 border border-indigo-300/20 p-5 sm:p-6 text-white shadow-xl"
                >
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold mb-1 tracking-tight drop-shadow">
                        {t('dashboard.welcome')}, {user?.firstName}! 👋
                      </h1>
                      <p className="text-blue-100/90 text-sm">
                        {t('dashboard.dealerBanner')}
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab("post")}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-primary-500/25 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Post Crop Need</span>
                    </button>
                  </div>
                </motion.div>

                {/* Stats grid — balanced 4-column glass cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      icon: "🛒",
                      label: t('dashboard.activeListings'),
                      value: String(activeListingsCount),
                      highlight: true,
                      onClick: () => setActiveTab("post"),
                      action: "Manage Posts →",
                    },
                    {
                      icon: "👨‍🌾",
                      label: t('dashboard.farmerContacts', 'Purchase Deals'),
                      value: String(dealsCount),
                      onClick: () => setActiveTab("deals"),
                      action: "Manage Deals →",
                    },
                    {
                      icon: "📦",
                      label: t('dashboard.products'),
                      value: String(user?.dealerProfile?.products?.length || "0"),
                      onClick: () => setActiveTab("post"),
                    },
                    {
                      icon: "⭐",
                      label: "Average Rating",
                      value: ratingSummary?.totalRatings
                        ? `${ratingSummary.averageRating.toFixed(1)}/5`
                        : "—",
                      highlight: true,
                      onClick: () => setActiveTab("deals"),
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
                          ? "hover:border-primary-400/45 hover:bg-black/45 hover:scale-[1.02] cursor-pointer"
                          : "cursor-default hover:bg-black/45"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{stat.icon}</span>
                        {stat.action && (
                          <span className="text-[11px] font-bold text-primary-300">
                            {stat.action}
                          </span>
                        )}
                      </div>
                      <p className="text-2xl font-bold text-white">
                        {stat.value}
                      </p>
                      <p className="text-xs sm:text-sm text-white/65 font-medium">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Profile info — balanced multi-column glass card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <h2 className="text-base font-semibold text-white">{t('dashboard.yourProfile')}</h2>
                    <Link
                      to="/dealer/profile"
                      className="text-xs text-primary-300 hover:text-white bg-primary-500/20 hover:bg-primary-500/35 px-3.5 py-1.5 rounded-xl border border-primary-400/30 transition flex items-center gap-1.5 font-semibold"
                    >
                      <span>Manage Products &amp; Profile →</span>
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm">
                    <div>
                      <p className="text-white/55 text-xs mb-0.5">{t('dashboard.fullName')}</p>
                      <p className="font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
                    </div>
                    <div>
                      <p className="text-white/55 text-xs mb-0.5">{t('login.emailLabel')}</p>
                      <p className="font-medium text-white truncate">{user?.email}</p>
                    </div>
                    <div>
                      <p className="text-white/55 text-xs mb-0.5">{t('register.mobileNumber')}</p>
                      <p className="font-medium text-white">{user?.mobile}</p>
                    </div>
                    <div>
                      <p className="text-white/55 text-xs mb-0.5">{t('dashboard.address')}</p>
                      <p className="font-medium text-white truncate">{user?.address || "—"}</p>
                    </div>
                    {user?.dealerProfile && user.dealerProfile.products.length > 0 && (
                      <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-white/10">
                        <p className="text-white/55 text-xs mb-2">{t('dashboard.products')}</p>
                        <div className="flex flex-wrap gap-2">
                          {user.dealerProfile.products.map((p) => (
                            <span key={p} className="kd-pill-green">{p}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* Dealer Ratings Summary & Eligible Pending Ratings */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                  <div className="xl:col-span-7">
                    <RatingSummaryCard
                      summary={ratingSummary}
                      loading={loadingRatings}
                      title="Your Dealer Ratings"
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
                  onSuccess={loadDealerHomeStats}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </DashboardBackground>
  );
};

export default DealerDashboard;
