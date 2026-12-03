import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";

const AnimatedBackground = ({ children, onRefresh }) => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0a140d] text-white">
      {/* Top Action Buttons */}
      <div className="absolute top-6 left-6 z-50 flex items-center gap-3">
        <Link
          to="/"
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white/90 bg-black/40 hover:bg-black/60 backdrop-blur-xl rounded-full border border-white/20 hover:border-primary-400/50 transition-all hover:scale-105 active:scale-95 shadow-lg"
        >
          <ArrowLeft className="w-4 h-4 text-primary-400" />
          Back to Home
        </Link>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white/90 bg-black/40 hover:bg-black/60 backdrop-blur-xl rounded-full border border-white/20 hover:border-primary-400/50 transition-all hover:scale-105 active:scale-95 shadow-lg cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-primary-400" />
            Refresh
          </button>
        )}
      </div>

      {/* Agricultural Hero Background with slow-zoom */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: 1.06 }}
          transition={{ duration: 24, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/hero-bg.jpg')" }}
        />
        {/* Dark agricultural gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#07110b]/82 via-[#102015]/68 to-[#07110b]/88" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-20">
        {children}
      </div>
    </div>
  );
};

export default AnimatedBackground;
