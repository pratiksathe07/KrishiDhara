import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Briefcase,
  Plus,
  Users,
  IndianRupee,
  Calendar,
  Clock,
  MapPin,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  Phone,
  Zap,
  RefreshCw,
  SlidersHorizontal,
  ChevronRight,
  AlertCircle,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getMyLabourRequirements,
  getAllLabourRequirements,
  updateLabourRequirementStatus,
  deleteLabourRequirement,
} from "../../services/labourRequirementService";
import LabourRequirementModal from "../../components/farmer/LabourRequirementModal";
import { LABOUR_SKILLS } from "../../constants/labourSkills";

const FarmerLabourRequirements = ({ user }) => {
  const { t } = useTranslation();

  // Active view: 'my' (My Requirements) or 'marketplace' (All Community Posts)
  const [activeTab, setActiveTab] = useState("my");

  // Data states
  const [myRequirements, setMyRequirements] = useState([]);
  const [marketplaceReqs, setMarketplaceReqs] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Search
  const [search, setSearch] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReq, setEditingReq] = useState(null);

  // Fetch farmer's own requirements
  const fetchMyData = useCallback(async () => {
    try {
      const res = await getMyLabourRequirements();
      if (res.data?.success) {
        setMyRequirements(res.data.data.requirements || []);
        if (res.data.data.stats) {
          setStats(res.data.data.stats);
        }
      }
    } catch (err) {
      toast.error(err.message || "Failed to load your requirements.");
    }
  }, []);

  // Fetch community requirements
  const fetchMarketplaceData = useCallback(async () => {
    try {
      const res = await getAllLabourRequirements({ status: "active" });
      if (res.data?.success) {
        setMarketplaceReqs(res.data.data.requirements || []);
      }
    } catch (err) {
      toast.error(err.message || "Failed to load community requirements.");
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchMyData(), fetchMarketplaceData()]);
    setLoading(false);
  }, [fetchMyData, fetchMarketplaceData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.success("Requirements updated!");
  };

  const handleOpenCreateModal = () => {
    setEditingReq(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (req) => {
    setEditingReq(req);
    setIsModalOpen(true);
  };

  const handleStatusToggle = async (id, currentStatus) => {
    const nextStatus = currentStatus === "active" ? "completed" : "active";
    try {
      await updateLabourRequirementStatus(id, nextStatus);
      toast.success(
        nextStatus === "completed"
          ? "Requirement marked as Completed!"
          : "Requirement reopened as Active!"
      );
      fetchMyData();
    } catch (err) {
      toast.error(err.message || "Failed to change status.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this labour requirement?")) {
      return;
    }
    try {
      await deleteLabourRequirement(id);
      toast.success("Requirement deleted.");
      fetchMyData();
    } catch (err) {
      toast.error(err.message || "Failed to delete requirement.");
    }
  };

  // Filtered requirements based on activeTab
  const currentList = activeTab === "my" ? myRequirements : marketplaceReqs;

  const filteredRequirements = useMemo(() => {
    return currentList.filter((item) => {
      // Status filter
      if (activeTab === "my" && selectedStatus !== "all" && item.status !== selectedStatus) {
        return false;
      }

      // Skill / Work Type filter
      if (selectedSkill !== "All" && item.workType?.toLowerCase() !== selectedSkill.toLowerCase()) {
        return false;
      }

      // Search query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesTitle = item.title?.toLowerCase().includes(q);
        const matchesWork = item.workType?.toLowerCase().includes(q);
        const matchesVillage = item.location?.village?.toLowerCase().includes(q);
        const matchesTaluka = item.location?.taluka?.toLowerCase().includes(q);
        const matchesDistrict = item.location?.district?.toLowerCase().includes(q);
        const matchesDesc = item.description?.toLowerCase().includes(q);
        return matchesTitle || matchesWork || matchesVillage || matchesTaluka || matchesDistrict || matchesDesc;
      }

      return true;
    });
  }, [currentList, activeTab, selectedStatus, selectedSkill, search]);

  const totalWorkersNeeded = useMemo(() => {
    return myRequirements
      .filter((r) => r.status === "active")
      .reduce((sum, r) => sum + (r.laboursNeeded || 0), 0);
  }, [myRequirements]);

  return (
    <div className="space-y-6">
      {/* ── Top Hero / Action Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl backdrop-blur-xl bg-gradient-to-r from-emerald-900/65 via-green-800/50 to-teal-900/60 p-6 sm:p-8 text-white shadow-xl border border-emerald-400/25"
      >
        <div className="absolute -top-16 -right-16 w-60 h-60 bg-primary-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold uppercase tracking-wider mb-3">
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Labour Hiring & Requirements</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              Post Labour Requirements
            </h1>
            <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed font-medium">
              Need workers for sowing, plowing, harvesting, or weeding? Post your work requirement here and connect with registered agricultural labours.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center justify-center shadow-sm cursor-pointer"
              title="Refresh requirements"
            >
              <RefreshCw className={`w-5 h-5 text-primary-300 ${refreshing ? "animate-spin" : ""}`} />
            </button>

            <button
              onClick={handleOpenCreateModal}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white font-extrabold text-sm shadow-glow hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
              <span>Post New Requirement</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* ── Summary Counters ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            icon: "📢",
            label: "Total Posted",
            value: stats.total,
            desc: "All time posts",
          },
          {
            icon: "⚡",
            label: "Active Requirements",
            value: stats.active,
            highlight: true,
            desc: "Currently open",
          },
          {
            icon: "👷",
            label: "Labours Needed",
            value: totalWorkersNeeded,
            desc: "For active jobs",
          },
          {
            icon: "✅",
            label: "Completed Works",
            value: stats.completed,
            desc: "Successfully finished",
          },
        ].map((st, i) => (
          <motion.div
            key={st.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-4 sm:p-5 shadow-xl hover:border-white/25 transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{st.icon}</span>
              <span className="text-[11px] font-semibold text-white/50">{st.desc}</span>
            </div>
            <p
              className={`text-2xl sm:text-3xl font-black ${
                st.highlight ? "text-primary-400" : "text-white"
              }`}
            >
              {st.value}
            </p>
            <p className="text-xs text-white/65 font-bold mt-0.5">{st.label}</p>
          </motion.div>
        ))}
      </div>

      {/* ── View Switcher & Controls ── */}
      <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-4 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          {/* Main Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("my")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "my"
                  ? "bg-primary-600 text-white shadow-md shadow-primary-500/25"
                  : "bg-white/10 text-white/75 hover:bg-white/20"
              }`}
            >
              <span>My Posted Requirements</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full ${
                  activeTab === "my"
                    ? "bg-white/20 text-white"
                    : "bg-white/15 text-white/80"
                }`}
              >
                {myRequirements.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("marketplace")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "marketplace"
                  ? "bg-primary-600 text-white shadow-md shadow-primary-500/25"
                  : "bg-white/10 text-white/75 hover:bg-white/20"
              }`}
            >
              <span>Community Requirements</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full ${
                  activeTab === "marketplace"
                    ? "bg-white/20 text-white"
                    : "bg-white/15 text-white/80"
                }`}
              >
                {marketplaceReqs.length}
              </span>
            </button>
          </div>

          {activeTab === "my" && (
            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <span className="text-xs text-white/55 font-semibold mr-1">Status:</span>
              {["all", "active", "completed"].map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStatus(st)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-bold capitalize transition cursor-pointer ${
                    selectedStatus === st
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-white/10 text-white/75 hover:bg-white/20"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search & Skill Dropdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, village, taluka, or description..."
              className="w-full pl-10 pr-4 py-2 bg-white/10 rounded-xl border border-white/20 text-xs sm:text-sm text-white placeholder-white/45 font-medium focus:outline-none focus:ring-2 focus:ring-primary-400/40 focus:border-primary-400 transition"
            />
          </div>

          <div className="relative">
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full px-3 py-2 bg-black/50 rounded-xl border border-white/20 text-xs sm:text-sm text-white font-semibold focus:outline-none focus:ring-2 focus:ring-primary-400/40 focus:border-primary-400 transition appearance-none cursor-pointer"
            >
              <option value="All" className="bg-[#102015] text-white">All Work Categories</option>
              {LABOUR_SKILLS.map((sk) => (
                <option key={sk} value={sk} className="bg-[#102015] text-white">
                  {sk}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-white/50 text-xs">
              ▼
            </div>
          </div>
        </div>
      </div>

      {/* ── Requirements List / Cards Grid ── */}
      {loading ? (
        <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-12 text-center shadow-xl">
          <RefreshCw className="w-8 h-8 text-primary-400 animate-spin mx-auto mb-3" />
          <p className="text-white/65 font-bold text-sm">Loading labour requirements...</p>
        </div>
      ) : filteredRequirements.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-3xl p-12 text-center shadow-xl"
        >
          <div className="h-16 w-16 bg-white/10 border border-white/15 rounded-3xl flex items-center justify-center mx-auto mb-4 text-3xl shadow-sm">
            📢
          </div>
          <h3 className="text-white font-extrabold text-lg mb-1">
            {activeTab === "my"
              ? "No labour requirements posted yet"
              : "No community requirements matching your search"}
          </h3>
          <p className="text-white/60 text-xs sm:text-sm max-w-md mx-auto mb-6">
            {activeTab === "my"
              ? "Need workers for harvesting, weeding, sowing, or other farm tasks? Post your requirements now."
              : "Try clearing search filters or check back later for new labour opportunities."}
          </p>
          {activeTab === "my" && (
            <button
              onClick={handleOpenCreateModal}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white font-bold text-sm shadow-glow hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Your First Requirement</span>
            </button>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <AnimatePresence>
            {filteredRequirements.map((req, idx) => {
              const isOwner =
                user?._id &&
                (req.farmerId?._id === user._id || req.farmerId === user._id);
              const isActive = req.status === "active";
              const isCompleted = req.status === "completed";
              const isUrgent = req.urgency === "urgent";

              const formattedDate = req.startDate
                ? new Date(req.startDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Immediately";

              const farmerObj = req.farmerId || {};
              const farmerName =
                farmerObj.firstName || farmerObj.lastName
                  ? `${farmerObj.firstName || ""} ${farmerObj.lastName || ""}`.trim()
                  : "Farmer";

              return (
                <motion.div
                  key={req._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className={`backdrop-blur-xl border rounded-3xl p-5 sm:p-6 shadow-xl transition-all duration-300 flex flex-col justify-between group text-white ${
                    isActive
                      ? "bg-black/35 border-white/15 hover:border-primary-400/45 hover:bg-black/45"
                      : "bg-black/25 border-white/10 opacity-80"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full border shadow-sm ${
                            isActive
                              ? "bg-primary-500/20 text-primary-300 border-primary-400/30"
                              : isCompleted
                              ? "bg-blue-500/20 text-blue-300 border-blue-400/30"
                              : "bg-white/10 text-white/70 border-white/15"
                          }`}
                        >
                          {isActive && (
                            <span className="h-2 w-2 rounded-full bg-primary-400 animate-pulse" />
                          )}
                          {req.status === "active"
                            ? "Active / Open"
                            : req.status === "completed"
                            ? "Work Completed"
                            : "Cancelled"}
                        </span>

                        {isUrgent && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 shadow-sm">
                            <Zap className="w-3 h-3 fill-current text-amber-400" />
                            Urgent ⚡
                          </span>
                        )}
                      </div>

                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                        {req.workType}
                      </span>
                    </div>

                    {/* Title */}
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-white group-hover:text-primary-300 transition-colors leading-snug">
                        {req.title}
                      </h3>
                      {activeTab === "marketplace" && (
                        <p className="text-xs text-white/60 font-semibold mt-1">
                          Posted by: <span className="text-white">{farmerName}</span>
                        </p>
                      )}
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                      <div>
                        <span className="text-[11px] text-white/50 font-bold block mb-0.5">
                          Workers Needed
                        </span>
                        <div className="flex items-center gap-1.5 text-white font-extrabold text-sm">
                          <Users className="w-4 h-4 text-primary-400" />
                          <span>{req.laboursNeeded} Labours</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] text-white/50 font-bold block mb-0.5">
                          Daily Wage
                        </span>
                        <div className="flex items-center gap-1 text-white font-extrabold text-sm">
                          <span className="text-emerald-300">₹{req.wagePerDay}</span>
                          <span className="text-[10px] text-white/50 font-normal">
                            /{req.wageUnit || "day"}
                          </span>
                        </div>
                      </div>

                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-[11px] text-white/50 font-bold block mb-0.5">
                          Start & Duration
                        </span>
                        <div className="flex items-center gap-1 text-white/90 font-bold text-xs truncate">
                          <Calendar className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                          <span>{formattedDate}</span>
                          <span className="text-white/50 font-medium">
                            ({req.durationDays}d)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Farm Location */}
                    {req.location && (
                      <div className="flex items-start gap-1.5 text-xs text-white/75 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-primary-400 mt-0.5 shrink-0" />
                        <span className="leading-snug">
                          {[
                            req.location.village,
                            req.location.taluka,
                            req.location.district,
                            req.location.gatNo ? `Gat: ${req.location.gatNo}` : null,
                          ]
                            .filter(Boolean)
                            .join(", ") || "Location specified on contact"}
                          {req.location.landmark && (
                            <span className="text-white/50 block text-[11px]">
                              Landmark: {req.location.landmark}
                            </span>
                          )}
                        </span>
                      </div>
                    )}

                    {/* Description Notes */}
                    {req.description && (
                      <p className="text-xs text-white/80 bg-white/5 p-3 rounded-xl border border-white/10 leading-relaxed font-normal">
                        {req.description}
                      </p>
                    )}
                  </div>

                  {/* Footer / Actions */}
                  <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-white/50 font-medium">
                      {req.createdAt
                        ? `Posted ${new Date(req.createdAt).toLocaleDateString("en-IN")}`
                        : ""}
                    </span>

                    {isOwner ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatusToggle(req._id, req.status)}
                          className={`text-xs px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 border shadow-sm cursor-pointer ${
                            isActive
                              ? "bg-primary-500/20 text-primary-300 hover:bg-primary-500/30 border-primary-400/30"
                              : "bg-white/10 text-white hover:bg-white/20 border-white/20"
                          }`}
                          title={isActive ? "Mark work as finished" : "Re-open requirement"}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isActive ? "Mark Done" : "Reopen"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(req)}
                          className="p-1.5 rounded-xl text-white/70 hover:text-primary-300 hover:bg-white/10 border border-white/15 transition cursor-pointer"
                          title="Edit requirement"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(req._id)}
                          className="p-1.5 rounded-xl text-white/60 hover:text-red-300 hover:bg-red-500/15 border border-white/15 transition cursor-pointer"
                          title="Delete requirement"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      farmerObj.mobile && (
                        <a
                          href={`tel:${farmerObj.mobile}`}
                          className="text-xs font-bold bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white px-4 py-2 rounded-xl transition shadow-md flex items-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Call {farmerObj.mobile}</span>
                        </a>
                      )
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* ── Post / Edit Requirement Modal ── */}
      <LabourRequirementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        requirement={editingReq}
        user={user}
        onSuccess={fetchMyData}
      />
    </div>
  );
};

export default FarmerLabourRequirements;
