import { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Tractor, HardHat, Store, ArrowRight, Leaf, Play } from "lucide-react";
import Footer from "../components/Footer";
import LanguageSwitcher from "../components/ui/LanguageSwitcher";
import { useTranslation } from "react-i18next";

const Home = () => {
  const { isAuthenticated, role } = useAuth();
  const { t } = useTranslation();

  // Scroll animations for the video section
  const videoSectionRef = useRef(null);
  const videoRef = useRef(null);
  const isVideoInView = useInView(videoSectionRef, { amount: 0.5 });

  const { scrollYProgress } = useScroll({
    target: videoSectionRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1, 1.08]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.35, 1, 1, 0.35]);

  useEffect(() => {
    if (videoRef.current) {
      if (isVideoInView) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isVideoInView]);

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.16 },
    },
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
  };

  const rollOut = {
    hidden: { opacity: 0, x: -30, rotate: -6 },
    show: { opacity: 1, x: 0, rotate: 0, transition: { duration: 0.7, type: "spring", bounce: 0.35 } },
  };

  return (
    <div className="relative min-h-screen bg-[#0a140d] overflow-hidden text-white font-sans">
      {/* Full-Screen Agricultural Landscape Background with slow zoom */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: 1.06 }}
          transition={{ duration: 24, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/hero-bg.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07110b]/82 via-[#102015]/68 to-[#07110b]/92" />
      </div>

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Glassmorphism Navbar */}
        <header className="w-full h-[76px] bg-black/35 backdrop-blur-xl border-b border-white/15 sticky top-0 z-30 shadow-lg flex items-center">
          <nav className="w-full max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
              className="flex items-center gap-3 shrink-0"
            >
              <Link to="/" className="flex items-center">
                <img
                  src="/logo.png"
                  alt="KrishiDhara Logo"
                  className="h-12 sm:h-14 w-auto object-contain drop-shadow-lg"
                />
              </Link>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              initial="hidden"
              animate="show"
              className="hidden lg:inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary-400/35 bg-primary-900/40 backdrop-blur-md shadow-inner whitespace-nowrap"
            >
              <Leaf className="w-4 h-4 text-primary-400" />
              <span className="text-xs font-semibold text-primary-200 tracking-wide uppercase">
                {t("home.navTagline")}
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
              className="flex items-center gap-2.5 sm:gap-3"
            >
              <LanguageSwitcher />
              {isAuthenticated ? (
                <Link
                  to={`/${role}/dashboard`}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white font-semibold text-sm transition-all shadow-glow hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  {t("home.dashboard")} <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 sm:px-5 py-2 rounded-full text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 transition-all text-sm font-medium backdrop-blur-sm"
                  >
                    {t("home.login")}
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white text-sm font-semibold transition-all shadow-glow hover:scale-105 active:scale-95 flex items-center gap-1.5"
                  >
                    {t("home.getStarted")}
                  </Link>
                </>
              )}
            </motion.div>
          </nav>
        </header>

        {/* Hero Section */}
        <main className="flex-grow flex flex-col items-center justify-center px-6 pt-16 pb-14 text-center">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="max-w-4xl mx-auto w-full"
          >
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/20 border border-primary-400/35 text-primary-200 text-xs font-bold tracking-widest uppercase mb-6 backdrop-blur-md shadow-sm"
            >
              <span className="h-2 w-2 rounded-full bg-primary-400 animate-pulse" />
              <span>SMART AGRICULTURE PLATFORM</span>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl sm:text-6xl lg:text-7xl font-extrabold mb-6 leading-[1.12] tracking-tight drop-shadow-xl text-balance"
            >
              {t("home.heroTitle1")} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 via-emerald-300 to-green-200 filter drop-shadow-lg">
                {t("home.heroTitle2")}
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-lg sm:text-xl text-gray-200/90 mb-9 max-w-2xl mx-auto leading-relaxed drop-shadow-md font-light"
            >
              {t("home.heroSubtitle")}
            </motion.p>

            {/* Primary CTA Buttons */}
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white font-bold text-base shadow-glow hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>{t("home.getStarted")}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-black/40 hover:bg-black/55 text-white border border-white/25 hover:border-primary-400/50 backdrop-blur-xl font-semibold text-base shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>{t("home.login")}</span>
              </Link>
            </motion.div>

            {/* Ecosystem Pillars Row */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto w-full">
              {[
                { value: "5,000+", label: "Active Farmers" },
                { value: "1,200+", label: "Skilled Labour" },
                { value: "850+", label: "Verified Dealers" },
                { value: "100%", label: "Direct Marketplace" },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="kd-glass-card p-5 text-left group cursor-default"
                >
                  <p className="text-2xl sm:text-3xl font-extrabold text-white group-hover:text-primary-400 transition-colors tracking-tight mb-1">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-white/65">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </main>

        {/* Interactive Scroll Video Section */}
        <section ref={videoSectionRef} className="relative w-full max-w-7xl mx-auto px-6 pt-4 pb-20 flex flex-col items-center justify-start">
          <motion.div
            style={{ opacity, scale }}
            className="w-full h-[65vh] sm:h-[75vh] rounded-[2.5rem] overflow-hidden relative shadow-2xl border border-white/20 group cursor-default bg-black/50 backdrop-blur-xl"
          >
            <video
              ref={videoRef}
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-85"
              poster="/hero-bg.jpg"
            >
              <source src="/farmer.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            <div className="absolute inset-0 bg-gradient-to-t from-[#07110b]/95 via-[#0a140d]/45 to-transparent flex flex-col justify-end p-8 sm:p-16">
              <motion.div
                initial={{ y: 40, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.15 }}
                viewport={{ once: false, margin: "-50px" }}
                className="max-w-2xl"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md mb-6 border border-white/20">
                  <div className="bg-primary-500 rounded-full p-1">
                    <Play className="w-3 h-3 text-white fill-white" />
                  </div>
                  <span className="text-xs font-semibold text-white tracking-widest uppercase">
                    {t("home.interactiveVision")}
                  </span>
                </div>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-5 drop-shadow-xl leading-tight">
                  {t("home.futureOf")} <br />
                  <span className="text-primary-400">{t("home.digitalFarming")}</span>
                </h2>

                <div className="flex flex-col sm:flex-row items-start justify-start gap-4">
                  <Link
                    to="/register"
                    className="group px-8 py-4 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white font-semibold text-lg transition-all shadow-glow hover:scale-105 active:scale-95 flex items-center gap-2"
                  >
                    {t("home.startJourney")}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* Role Cards Section */}
        <section className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-24">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-primary-400 text-xs font-bold uppercase tracking-widest block mb-2">
              • KRISHIDHARA ECOSYSTEM
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow">
              Bridging the gap between rural agriculture & digital commerce.
            </h2>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            className="grid sm:grid-cols-3 gap-6 lg:gap-8"
          >
            {[
              {
                icon: Tractor,
                role: t("register.farmer"),
                desc: t("home.farmerDesc"),
                tag: "Land & Crop Management",
                color: "from-emerald-500/20 to-green-600/20",
                iconColor: "text-emerald-400",
                badge: "bg-emerald-500/20 text-emerald-200 border-emerald-400/30",
              },
              {
                icon: HardHat,
                role: t("register.labour"),
                desc: t("home.labourDesc"),
                tag: "Skilled Labour Network",
                color: "from-amber-500/20 to-orange-600/20",
                iconColor: "text-amber-400",
                badge: "bg-amber-500/20 text-amber-200 border-amber-400/30",
              },
              {
                icon: Store,
                role: t("register.dealer"),
                desc: t("home.dealerDesc"),
                tag: "Produce Trading Hub",
                color: "from-sky-500/20 to-blue-600/20",
                iconColor: "text-sky-400",
                badge: "bg-sky-500/20 text-sky-200 border-sky-400/30",
              },
            ].map((card) => (
              <motion.div
                key={card.role}
                variants={rollOut}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className="group relative overflow-hidden rounded-3xl p-1 bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl border border-white/15 shadow-2xl transition-all hover:border-primary-400/40"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                <div className="relative h-full bg-black/50 rounded-[1.4rem] p-7 backdrop-blur-md flex flex-col justify-between z-10">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-6">
                      <div className={`p-3.5 rounded-2xl bg-white/10 ring-1 ring-white/15 group-hover:ring-white/30 transition-all ${card.iconColor}`}>
                        <card.icon className="w-7 h-7" />
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${card.badge}`}>
                        {card.tag}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3 tracking-wide">{card.role}</h3>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <Link
                    to="/register"
                    className="mt-7 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-primary-400 group-hover:text-primary-300 group-hover:translate-x-1 transition-all"
                  >
                    <span>Explore Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Home;
