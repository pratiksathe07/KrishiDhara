import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import DashboardBrand from "../ui/DashboardBrand";
import DealerProfileDropdown from "./DealerProfileDropdown";

const DealerHeader = ({ showBackToDashboard = false }) => {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-black/35 border-b border-white/15 shadow-lg">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <DashboardBrand
            to="/dealer/dashboard"
            roleLabel={t("register.dealer", "Dealer")}
          />

          {showBackToDashboard && (
            <Link
              to="/dealer/dashboard"
              className="text-xs text-white/85 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl transition border border-white/15 hidden md:inline-flex items-center gap-1.5 font-semibold shrink-0"
            >
              <span>←</span>
              <span>Back to Dashboard</span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <LanguageSwitcher />
          <DealerProfileDropdown />
        </div>
      </div>
    </header>
  );
};

export default DealerHeader;
