import { Link } from "react-router-dom";
import DashboardBackground from "../components/ui/DashboardBackground";

export const Unauthorized = () => (
  <DashboardBackground>
    <div className="relative z-10 flex-1 flex items-center justify-center p-4">
      <div className="kd-glass-panel rounded-3xl p-8 sm:p-10 max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-400/30 flex items-center justify-center text-3xl mx-auto mb-5 shadow-sm">
          🚫
        </div>
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-red-300 bg-red-500/15 border border-red-400/30 px-3 py-1 rounded-full mb-3">
          403 • Forbidden
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">Access Denied</h1>
        <p className="text-white/65 text-sm mb-6 font-medium">You do not have permission to access this page.</p>
        <Link to="/" className="btn-primary !w-auto inline-flex items-center justify-center px-8 py-3 rounded-xl font-bold">
          Go Back Home
        </Link>
      </div>
    </div>
  </DashboardBackground>
);

export const NotFound = () => (
  <DashboardBackground>
    <div className="relative z-10 flex-1 flex items-center justify-center p-4">
      <div className="kd-glass-panel rounded-3xl p-8 sm:p-10 max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary-500/20 border border-primary-400/30 flex items-center justify-center text-3xl mx-auto mb-5 shadow-sm">
          🌿
        </div>
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-primary-300 bg-primary-500/15 border border-primary-400/30 px-3 py-1 rounded-full mb-3">
          404 • Not Found
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">Page Not Found</h1>
        <p className="text-white/65 text-sm mb-6 font-medium">The page you are looking for doesn&apos;t exist or has moved.</p>
        <Link to="/" className="btn-primary !w-auto inline-flex items-center justify-center px-8 py-3 rounded-xl font-bold">
          Go Back Home
        </Link>
      </div>
    </div>
  </DashboardBackground>
);
