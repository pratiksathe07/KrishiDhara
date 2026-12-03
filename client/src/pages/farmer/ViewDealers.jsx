import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getDealers } from "../../services/userService";
import InlineStarBadge from "../../components/ratings/InlineStarBadge";
import { Search, X, Store, Package, Phone, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";

// All dealer products (mirrored from server constants)
const ALL_PRODUCTS = [
  "Wheat", "Rice / Paddy", "Maize / Corn", "Jowar / Sorghum",
  "Bajra / Pearl Millet", "Ragi / Finger Millet", "Barley", "Oats",
  "Chickpeas / Gram", "Tur / Pigeon Pea", "Moong / Green Gram",
  "Urad / Black Gram", "Masoor / Lentils", "Soybean", "Groundnut / Peanut",
  "Potato", "Onion", "Tomato", "Cabbage", "Cauliflower", "Carrot",
  "Brinjal / Eggplant", "Okra / Bhindi", "Green Chilli", "Cucumber",
  "Pumpkin", "Garlic", "Ginger", "Spinach",
  "Mango", "Banana", "Apple", "Orange", "Grapes", "Pomegranate",
  "Papaya", "Guava", "Watermelon", "Muskmelon", "Coconut",
  "Sugarcane", "Cotton", "Sunflower", "Mustard", "Sesame",
  "Turmeric", "Cumin", "Coriander", "Red Chilli", "Black Pepper",
  "Tamarind", "Flowers", "Milk", "Eggs", "Honey", "Fodder",
  "Seeds", "Bamboo", "Medicinal Plant",
];

// Avatar gradient palette — blue tones for dealers
const AVATAR_COLORS = [
  "from-blue-400 to-indigo-600",
  "from-cyan-400 to-blue-600",
  "from-violet-400 to-purple-600",
  "from-sky-400 to-cyan-600",
  "from-indigo-400 to-violet-600",
  "from-teal-400 to-cyan-600",
];
const getAvatarColor = (name = "") =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

// ─── Dealer Card ──────────────────────────────────────────────────────────────
const DealerCard = ({ dealer, index }) => {
  const { t } = useTranslation();
  const initials = `${dealer.firstName?.[0] ?? "?"}${dealer.lastName?.[0] ?? ""}`.toUpperCase();
  const avatarColor = getAvatarColor(dealer.firstName);
  const products = dealer.dealerProfile?.products ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 shadow-xl hover:border-primary-400/45 hover:bg-black/45 hover:-translate-y-1 transition-all duration-300 text-white"
    >
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        {/* Avatar */}
        <div
          className={`flex-shrink-0 h-12 w-12 rounded-xl bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white font-bold text-lg shadow-md`}
        >
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-white font-bold text-base truncate">
              {dealer.firstName} {dealer.lastName}
            </h3>
            <InlineStarBadge ratingSummary={dealer.ratingSummary} />
          </div>
          {dealer.address && (
            <p className="text-white/65 text-xs mt-0.5 flex items-center gap-1 truncate font-medium">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-primary-400" />
              <span className="truncate">{dealer.address}</span>
            </p>
          )}
        </div>

        {/* Product count badge */}
        {products.length > 0 && (
          <span className="flex-shrink-0 text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-1 rounded-full shadow-sm">
            {products.length} {products.length > 1 ? t('dashboard.products') : t('dashboard.product')}
          </span>
        )}
      </div>

      {/* Products */}
      {products.length > 0 && (
        <div className="mb-4">
          <p className="text-white/50 text-xs mb-2 font-bold uppercase tracking-wide">
            {t('dashboard.products')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {products.slice(0, 5).map((product) => (
              <span
                key={product}
                className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-semibold"
              >
                {t(`products.${product}`)}
              </span>
            ))}
            {products.length > 5 && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/65 font-medium">
                +{products.length - 5} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Contact */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10">
        <div className="flex items-center gap-1.5 text-white/75 text-xs font-semibold">
          <Phone className="w-3.5 h-3.5 text-primary-400" />
          <span>{dealer.mobile}</span>
        </div>
        <a
          href={`tel:${dealer.mobile}`}
          className="text-xs font-bold bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white px-4 py-1.5 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-md shadow-primary-500/20"
        >
          {t('dashboard.contact')}
        </a>
      </div>
    </motion.div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const ViewDealers = () => {
  const { t } = useTranslation();
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showAllProducts, setShowAllProducts] = useState(false);

  const fetchDealers = useCallback(async (products) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDealers(products);
      setDealers(res.data.data.dealers);
    } catch (err) {
      setError(err.message || "Failed to load dealer profiles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDealers(selectedProducts);
  }, [selectedProducts, fetchDealers]);

  const toggleProduct = (product) => {
    setSelectedProducts((prev) =>
      prev.includes(product) ? prev.filter((p) => p !== product) : [...prev, product]
    );
  };

  const clearFilters = () => {
    setSelectedProducts([]);
    setSearch("");
  };

  // Client-side name search (after server product filter)
  const displayed = dealers.filter((d) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      d.firstName?.toLowerCase().includes(q) ||
      d.lastName?.toLowerCase().includes(q)
    );
  });

  const visibleProducts = showAllProducts ? ALL_PRODUCTS : ALL_PRODUCTS.slice(0, 16);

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
          <Store className="w-6 h-6 text-primary-300" />
          <h1 className="text-xl sm:text-2xl font-bold">{t('dashboard.dealersTitle')}</h1>
        </div>
        <p className="text-emerald-100/90 text-sm font-medium relative z-10">
          {t('dashboard.dealersDesc')}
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
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Product filter chips */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-white/60 text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-primary-400" /> {t('dashboard.filterByProduct')}
            </p>
            <div className="flex items-center gap-3">
              {selectedProducts.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center gap-1 transition cursor-pointer"
                >
                  <X className="w-3 h-3" /> {t('dashboard.clear')} ({selectedProducts.length})
                </button>
              )}
              <button
                onClick={() => setShowAllProducts((v) => !v)}
                className="text-xs font-bold text-primary-400 hover:text-primary-300 transition cursor-pointer"
              >
                {showAllProducts ? t('dashboard.showLess') : t('dashboard.showAll')}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {visibleProducts.map((product) => {
                const active = selectedProducts.includes(product);
                return (
                  <motion.button
                    key={product}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => toggleProduct(product)}
                    className={`text-xs px-3 py-1.5 rounded-full border font-semibold transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
                      active
                        ? "bg-emerald-100 border-emerald-300 text-emerald-900 shadow-sm"
                        : "bg-white/10 border-white/15 text-white/80 hover:bg-white/20 hover:border-white/30"
                    }`}
                  >
                    {active && <span className="mr-1">✓</span>}
                    {t(`products.${product}`)}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Results count */}
      <div className="flex items-center justify-between px-1">
        <p className="text-white/75 text-sm font-medium">
          {loading
            ? t('dashboard.loading')
            : `${displayed.length} ${displayed.length !== 1 ? t('dashboard.dealersFound') : t('dashboard.dealerFound')}`}
          {selectedProducts.length > 0 && !loading && (
            <span className="ml-1 text-primary-400 font-bold">
              • {t('dashboard.filteredBy')} {selectedProducts.length} {selectedProducts.length > 1 ? t('dashboard.products') : t('dashboard.product')}
            </span>
          )}
        </p>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-5 animate-pulse h-44 shadow-xl"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="bg-red-500/15 border border-red-400/30 rounded-2xl p-6 text-center text-red-300 shadow-xl backdrop-blur-xl">
          <p className="font-semibold">{error}</p>
          <button
            onClick={() => fetchDealers(selectedProducts)}
            className="mt-3 text-sm text-red-200 font-bold underline hover:no-underline cursor-pointer"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && displayed.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-12 text-center shadow-xl"
        >
          <p className="text-4xl mb-3">🏪</p>
          <p className="text-white font-bold text-base">{t('dashboard.noDealersFound')}</p>
          <p className="text-white/60 text-sm mt-1">
            {selectedProducts.length > 0
              ? "Try removing some product filters."
              : "No registered dealers yet."}
          </p>
          {selectedProducts.length > 0 && (
            <button
              onClick={clearFilters}
              className="mt-4 text-sm font-bold text-primary-400 hover:text-primary-300 underline transition cursor-pointer"
            >
              {t('dashboard.clear')}
            </button>
          )}
        </motion.div>
      )}

      {/* Dealer cards grid */}
      {!loading && !error && displayed.length > 0 && (
        <AnimatePresence mode="popLayout">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayed.map((dealer, i) => (
              <DealerCard key={dealer._id} dealer={dealer} index={i} />
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
};

export default ViewDealers;
