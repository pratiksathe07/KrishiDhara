import { Link } from "react-router-dom";

/**
 * Shared compact KrishiDhara dashboard branding + optional role badge.
 * Preserves aspect ratio (w-auto object-contain) across desktop, tablet, and mobile.
 */
const DashboardBrand = ({ roleLabel = "", to = "", className = "" }) => {
  const logoEl = (
    <img
      src="/logo.png"
      alt="KrishiDhara Logo"
      className="h-7 sm:h-8 w-auto object-contain drop-shadow-md shrink-0"
    />
  );

  return (
    <div className={`flex items-center gap-2 sm:gap-2.5 min-w-0 ${className}`}>
      {to ? (
        <Link
          to={to}
          className="inline-flex items-center shrink-0 hover:opacity-95 transition-opacity"
        >
          {logoEl}
        </Link>
      ) : (
        logoEl
      )}

      {roleLabel && (
        <span className="inline-flex items-center text-[10px] sm:text-xs font-bold bg-emerald-100 text-emerald-900 rounded-full px-2.5 py-0.5 border border-emerald-300 shadow-sm shrink-0">
          {roleLabel}
        </span>
      )}
    </div>
  );
};

export default DashboardBrand;
