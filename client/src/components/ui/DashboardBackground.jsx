import { motion } from "framer-motion";

/**
 * DashboardBackground — Full-screen agricultural landscape background
 * with dark transparent forest-green gradient overlay for consistent readability
 * across Admin, Farmer, Worker, and Dealer modules.
 */
const DashboardBackground = ({
  children,
  overlayClassName = "bg-gradient-to-br from-[#07110b]/82 via-[#102015]/68 to-[#07110b]/88",
  className = "",
}) => {
  return (
    <div className={`min-h-screen flex flex-col relative overflow-x-hidden bg-[#0a140d] text-white font-sans ${className}`}>
      {/* Agricultural Field Landscape Background with slow zoom */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: 1.06 }}
          transition={{ duration: 24, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/hero-bg.jpg')" }}
        />
        <div className={`absolute inset-0 ${overlayClassName}`} />
      </div>

      {children}
    </div>
  );
};

export default DashboardBackground;
