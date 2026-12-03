import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import DealerProfileDropdown from "./DealerProfileDropdown";

const DealerHeader = ({ showBackToDashboard = false }) => {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-black/35 border-b border-white/15 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/dealer/dashboard" className="flex items-center gap-2 group">
            <img
              src="/logo.png"
              alt="KrishiDhara Logo"
              className="h-12 sm:h-14 w-auto object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-200"
            />
          </Link>
          <span className="hidden sm:inline-block text-xs font-bold bg-emerald-100 text-emerald-900 rounded-full px-3 py-1 border border-emerald-300 shadow-sm">
            {t("register.dealer", "Dealer")}
          </span>

          {showBackToDashboard && (
            <Link
              to="/dealer/dashboard"
              className="text-xs text-white/85 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl transition border border-white/15 hidden md:inline-flex items-center gap-1.5 font-semibold"
            >
              <span>←</span>
              <span>Back to Dashboard</span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <DealerProfileDropdown />
        </div>
      </div>
    </header>
  );
};

export default DealerHeader;
