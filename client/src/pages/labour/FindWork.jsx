import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Briefcase,
  Search,
  Filter,
  Users,
  IndianRupee,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Zap,
  RefreshCw,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { getAllLabourRequirements } from "../../services/labourRequirementService";
import { LABOUR_SKILLS } from "../../constants/labourSkills";

const FindWork = ({ user }) => {
  const { t } = useTranslation();
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("All");

  const mySkills = useMemo(() => {
    return user?.labourProfile?.skills || [];
  }, [user]);

  const fetchWork = useCallback(async () => {
    try {
      const res = await getAllLabourRequirements({ status: "active" });
      if (res.data?.success) {
        setRequirements(res.data.data.requirements || []);
      }
    } catch (err) {
      toast.error(err.message || "Failed to load farm jobs.");
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    await fetchWork();
    setLoading(false);
  }, [fetchWork]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchWork();
    setRefreshing(false);
    toast.success("Work listings refreshed!");
  };

  const filteredRequirements = useMemo(() => {
    return requirements.filter((req) => {
      if (selectedSkill !== "All" && req.workType?.toLowerCase() !== selectedSkill.toLowerCase()) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesTitle = req.title?.toLowerCase().includes(q);
        const matchesWork = req.workType?.toLowerCase().includes(q);
        const matchesVillage = req.location?.village?.toLowerCase().includes(q);
        const matchesTaluka = req.location?.taluka?.toLowerCase().includes(q);
        const matchesDistrict = req.location?.district?.toLowerCase().includes(q);
        const matchesDesc = req.description?.toLowerCase().includes(q);
        return matchesTitle || matchesWork || matchesVillage || matchesTaluka || matchesDistrict || matchesDesc;
      }
      return true;
    });
  }, [requirements, selectedSkill, search]);

  return (
    <div className="space-y-6">
      {/* ── Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl backdrop-blur-xl bg-gradient-to-r from-emerald-900/65 via-green-800/50 to-amber-900/45 p-6 sm:p-7 text-white shadow-xl border border-emerald-400/25"
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold uppercase tracking-wider mb-2 border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Farmer Work Opportunities</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-1">
              Find Agricultural Work & Jobs
            </h1>
            <p className="text-emerald-100/90 text-xs sm:text-sm font-medium">
              Browse requirements posted by nearby farmers and contact them directly for work.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition flex items-center justify-center shrink-0 self-start sm:self-auto cursor-pointer"
            title="Refresh listings"
          >
            <RefreshCw className={`w-5 h-5 text-primary-300 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </motion.div>

      {/* ── Filters & Search ── */}
      <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-4 shadow-xl space-y-3 text-white">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by crop, task, village, taluka, or district..."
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

        {/* Quick skill filter chips */}
        {mySkills.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-white/10">
            <span className="text-[11px] font-bold text-white/55 mr-1">Your Skills:</span>
            {mySkills.map((sk) => (
              <button
                key={sk}
                onClick={() => setSelectedSkill(selectedSkill === sk ? "All" : sk)}
                className={`text-xs px-2.5 py-1 rounded-full font-semibold transition border cursor-pointer ${
                  selectedSkill === sk
                    ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                    : "bg-white/10 hover:bg-white/20 text-white/80 border-white/15"
                }`}
              >
                {sk}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Listings Grid ── */}
      {loading ? (
        <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-12 text-center shadow-xl">
          <RefreshCw className="w-8 h-8 text-primary-400 animate-spin mx-auto mb-3" />
          <p className="text-white/65 font-bold text-sm">Loading available work...</p>
        </div>
      ) : filteredRequirements.length === 0 ? (
        <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-3xl p-12 text-center shadow-xl">
          <div className="h-16 w-16 bg-white/10 border border-white/15 rounded-3xl flex items-center justify-center mx-auto mb-4 text-3xl">
            🌾
          </div>
          <h3 className="text-white font-extrabold text-base sm:text-lg mb-1">
            No active work requirements found
          </h3>
          <p className="text-white/60 text-xs sm:text-sm max-w-sm mx-auto">
            Farmers post work requirements frequently. Check back soon or clear filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {filteredRequirements.map((req, idx) => {
              const formattedDate = req.startDate
                ? new Date(req.startDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Immediate";

              const farmerObj = req.farmerId || {};
              const farmerName =
                farmerObj.firstName || farmerObj.lastName
                  ? `${farmerObj.firstName || ""} ${farmerObj.lastName || ""}`.trim()
                  : "Farmer";

              const isUrgent = req.urgency === "urgent";

              return (
                <motion.div
                  key={req._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="backdrop-blur-xl bg-black/35 border border-white/15 hover:border-primary-400/45 hover:bg-black/45 rounded-3xl p-5 shadow-xl transition-all flex flex-col justify-between group text-white"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                          {req.workType}
                        </span>
                        {isUrgent && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                            <Zap className="w-3 h-3 fill-current text-amber-400" />
                            Urgent ⚡
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-primary-300 bg-primary-500/20 border border-primary-400/30 px-2 py-0.5 rounded-full">
                        Active Requirement
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-white group-hover:text-primary-300 transition-colors">
                        {req.title}
                      </h3>
                      <p className="text-xs text-white/60 font-semibold mt-0.5">
                        Farmer: <span className="text-white font-bold">{farmerName}</span>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-white/5 p-3 rounded-2xl border border-white/10 text-xs">
                      <div>
                        <span className="text-[11px] text-white/50 font-bold block mb-0.5">
                          Daily Wage
                        </span>
                        <div className="flex items-center gap-1 text-white font-extrabold text-sm">
                          <span className="text-emerald-300 font-black">₹{req.wagePerDay}</span>
                          <span className="text-[10px] text-white/50 font-normal">/day</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] text-white/50 font-bold block mb-0.5">
                          Workers Needed
                        </span>
                        <div className="flex items-center gap-1 text-white font-bold text-xs">
                          <Users className="w-3.5 h-3.5 text-primary-400" />
                          <span>{req.laboursNeeded} Labours</span>
                        </div>
                      </div>

                      <div className="col-span-2">
                        <span className="text-[11px] text-white/50 font-bold block mb-0.5">
                          Start Date & Duration
                        </span>
                        <div className="flex items-center gap-1 text-white/85 font-medium text-xs">
                          <Calendar className="w-3.5 h-3.5 text-primary-400" />
                          <span>{formattedDate}</span>
                          <span className="text-white/50 font-normal">({req.durationDays} days)</span>
                        </div>
                      </div>
                    </div>

                    {req.location && (
                      <div className="flex items-start gap-1.5 text-xs text-white/75 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-primary-400 mt-0.5 shrink-0" />
                        <span>
                          {[
                            req.location.village,
                            req.location.taluka,
                            req.location.district,
                            req.location.gatNo ? `Gat: ${req.location.gatNo}` : null,
                          ]
                            .filter(Boolean)
                            .join(", ") || "Farm location"}
                        </span>
                      </div>
                    )}

                    {req.description && (
                      <p className="text-xs text-white/80 bg-white/5 p-2.5 rounded-xl border border-white/10 leading-relaxed">
                        {req.description}
                      </p>
                    )}
                  </div>

                  {/* Contact Farmer Button */}
                  <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-white/50">
                      {req.createdAt
                        ? `Posted ${new Date(req.createdAt).toLocaleDateString("en-IN")}`
                        : ""}
                    </span>

                    {farmerObj.mobile ? (
                      <a
                        href={`tel:${farmerObj.mobile}`}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white font-bold text-xs shadow-lg shadow-primary-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Farmer ({farmerObj.mobile})</span>
                      </a>
                    ) : (
                      <span className="text-xs text-white/45 font-semibold">Contact through app</span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default FindWork;
