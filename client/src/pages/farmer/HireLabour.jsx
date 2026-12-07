import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getLabours } from "../../services/userService";
import { getProfileImageUrl } from "../../components/ProfileAvatar";
import InlineStarBadge from "../../components/ratings/InlineStarBadge";
import LabourProfileModal from "../../components/farmer/LabourProfileModal";
import { Search, X, Users, Briefcase, Eye } from "lucide-react";
import { useTranslation } from "react-i18next";

// All possible skills (mirrored from server constants)
const ALL_SKILLS = [
  "Plowing", "Harrowing", "Land Leveling", "Field Cleaning",
  "Seed Sowing", "Seedling Transplanting", "Planting",
  "Irrigation Management", "Watering Crops",
  "Fertilizer Application", "Organic Manure Application", "Compost Application",
  "Weeding", "Thinning", "Hoeing",
  "Pest Control", "Disease Control", "Crop Monitoring",
  "Pruning", "Harvesting", "Fruit Picking", "Vegetable Picking",
  "Crop Cutting", "Threshing", "Grain Drying", "Grain Cleaning",
  "Sorting and Grading", "Weighing and Packing", "Loading and Unloading",
  "Livestock Feeding", "Livestock Herding", "Animal Shed Cleaning",
  "Fence Repair", "Farm Equipment Maintenance", "Tractor Operation",
  "Agricultural Produce Transportation",
];

// Avatar color based on name initial
const AVATAR_COLORS = [
  "from-green-400 to-emerald-600",
  "from-blue-400 to-cyan-600",
  "from-purple-400 to-violet-600",
  "from-orange-400 to-amber-600",
  "from-pink-400 to-rose-600",
  "from-teal-400 to-green-600",
];
const getAvatarColor = (name = "") =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

const LabourCard = ({ labour, index, onSelect }) => {
  const { t } = useTranslation();
  const [imgError, setImgError] = useState(false);
  const fullName = `${labour.firstName || ""} ${labour.lastName || ""}`.trim();
  const initials = `${labour.firstName?.[0] ?? "?"}${labour.lastName?.[0] ?? ""}`.toUpperCase();
  const avatarColor = getAvatarColor(labour.firstName);
  const photoUrl = getProfileImageUrl(labour.profilePicture);
  const skills = labour.labourProfile?.skills ?? [];
  const exp = labour.labourProfile?.experienceYears;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      onClick={() => onSelect(labour)}
      className="h-full flex flex-col justify-between backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl hover:border-primary-400/50 hover:bg-black/45 hover:-translate-y-1 transition-all duration-300 text-white cursor-pointer group"
    >
      <div>
        {/* Header row: Photo/Initials, Name, Experience & Rating */}
        <div className="flex items-start gap-3.5 mb-4">
          <div
            className={`flex-shrink-0 h-12 w-12 rounded-xl bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white font-bold text-lg shadow-md overflow-hidden border border-white/15`}
          >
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

          <div className="flex-1 min-w-0">
            <h3 className="text-white font-bold text-base truncate group-hover:text-primary-300 transition-colors">
              {fullName}
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              {exp !== undefined && (
                <span className="text-white/70 text-xs flex items-center gap-1 font-medium">
                  <Briefcase className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                  {exp} {exp === 1 ? t("dashboard.yearExp") : t("dashboard.yearsExp")}
                </span>
              )}
            </div>
            <div className="mt-1.5">
              <InlineStarBadge ratingSummary={labour.ratingSummary} />
            </div>
          </div>
        </div>

        {/* Main Skills (show only up to 3 skills) */}
        <div className="mb-4">
          <p className="text-white/50 text-[11px] mb-2 font-bold uppercase tracking-wide">
            {t("dashboard.skills")}
          </p>
          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {skills.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="text-xs px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-white/90 font-medium"
                >
                  {t(`skills.${skill}`, skill)}
                </span>
              ))}
              {skills.length > 3 && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/60 font-medium">
                  +{skills.length - 3} more
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-white/45 italic">No skills added</span>
          )}
        </div>
      </div>

      {/* Footer Action: View Profile */}
      <div className="pt-3 border-t border-white/10 flex justify-end">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(labour);
          }}
          className="w-full text-xs font-bold bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white px-4 py-2 rounded-xl transition-all duration-200 shadow-md shadow-primary-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Profile</span>
        </button>
      </div>
    </motion.div>
  );
};

const HireLabour = () => {
  const { t } = useTranslation();
  const [labours, setLabours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [selectedLabour, setSelectedLabour] = useState(null);

  const fetchLabours = useCallback(async (skills) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getLabours(skills);
      setLabours(res.data.data.labours);
    } catch (err) {
      setError(err.message || "Failed to load labour profiles.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch whenever skill filters change
  useEffect(() => {
    fetchLabours(selectedSkills);
  }, [selectedSkills, fetchLabours]);

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const clearFilters = () => {
    setSelectedSkills([]);
    setSearch("");
  };

  // Client-side name search (after server skill filter)
  const displayed = labours.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      l.firstName?.toLowerCase().includes(q) ||
      l.lastName?.toLowerCase().includes(q)
    );
  });

  const visibleSkills = showAllSkills ? ALL_SKILLS : ALL_SKILLS.slice(0, 16);

  return (
    <div className="space-y-5">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl backdrop-blur-xl bg-gradient-to-r from-emerald-900/65 via-green-800/50 to-teal-900/60 p-6 text-white shadow-xl border border-emerald-400/25 relative overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-44 h-44 bg-primary-400/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex items-center gap-3 mb-1">
          <Users className="w-6 h-6 text-primary-300" />
          <h1 className="text-xl sm:text-2xl font-bold">{t('dashboard.hireLabourTitle')}</h1>
        </div>
        <p className="text-emerald-100/90 text-sm font-medium relative z-10">
          {t('dashboard.hireLabourDesc')}
        </p>
      </motion.div>

      {/* Search + Filter panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl"
      >
        {/* Search bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/45" />
          <input
            type="text"
            placeholder={t('dashboard.searchByName')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/45 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400/40 focus:border-primary-400 transition"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Skill filter chips */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-white/60 text-xs font-bold uppercase tracking-wide">
              {t('dashboard.filterBySkill')}
            </p>
            <div className="flex items-center gap-3">
              {selectedSkills.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 transition cursor-pointer"
                >
                  <X className="w-3 h-3" /> {t('dashboard.clear')} ({selectedSkills.length})
                </button>
              )}
              <button
                onClick={() => setShowAllSkills((v) => !v)}
                className="text-xs font-bold text-primary-400 hover:text-primary-300 transition cursor-pointer"
              >
                {showAllSkills ? t('dashboard.showLess') : t('dashboard.showAll')}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {visibleSkills.map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <motion.button
                    key={skill}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => toggleSkill(skill)}
                    className={`text-xs px-3 py-1.5 rounded-full border font-semibold transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
                      active
                        ? "bg-emerald-100 border-emerald-300 text-emerald-900 shadow-sm"
                        : "bg-white/10 border-white/15 text-white/80 hover:bg-white/20 hover:border-white/30"
                    }`}
                  >
                    {active && <span className="mr-1">✓</span>}
                    {t(`skills.${skill}`)}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Results header */}
      <div className="flex items-center justify-between px-1">
        <p className="text-white/75 text-sm font-medium">
          {loading ? t('dashboard.loading') : `${displayed.length} ${displayed.length !== 1 ? t('dashboard.laboursFound') : t('dashboard.labourFound')}`}
          {selectedSkills.length > 0 && !loading && (
            <span className="ml-1 text-primary-400 font-bold">• {t('dashboard.filteredBy')} {selectedSkills.length} {selectedSkills.length > 1 ? t('dashboard.skills') : t('dashboard.skill')}</span>
          )}
        </p>
      </div>

      {/* States */}
      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 animate-pulse h-44 shadow-xl" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-500/15 border border-red-400/30 rounded-2xl p-6 text-center text-red-300 shadow-xl backdrop-blur-xl">
          <p className="font-semibold">{error}</p>
          <button
            onClick={() => fetchLabours(selectedSkills)}
            className="mt-3 text-sm text-red-200 font-bold underline hover:no-underline cursor-pointer"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && displayed.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-12 text-center shadow-xl"
        >
          <p className="text-4xl mb-3">👷</p>
          <p className="text-white font-bold text-base">{t('dashboard.noLaboursFound')}</p>
          <p className="text-white/60 text-sm mt-1">
            {selectedSkills.length > 0
              ? "Try removing some skill filters."
              : "No registered labours yet."}
          </p>
          {selectedSkills.length > 0 && (
            <button
              onClick={clearFilters}
              className="mt-4 text-sm font-bold text-primary-400 hover:text-primary-300 underline transition cursor-pointer"
            >
              {t('dashboard.clear')}
            </button>
          )}
        </motion.div>
      )}

      {!loading && !error && displayed.length > 0 && (
        <AnimatePresence mode="popLayout">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {displayed.map((labour, i) => (
              <LabourCard
                key={labour._id}
                labour={labour}
                index={i}
                onSelect={setSelectedLabour}
              />
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Detailed Labour Profile Modal */}
      <LabourProfileModal
        isOpen={Boolean(selectedLabour)}
        onClose={() => setSelectedLabour(null)}
        labour={selectedLabour}
      />
    </div>
  );
};

export default HireLabour;
