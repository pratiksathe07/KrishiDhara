import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight, Globe, Share2, Phone, MapPin } from "lucide-react";
import toast from "react-hot-toast";

const Footer = () => {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Subscribed! You will receive weekly updates.");
    setEmail("");
  };

  const scrollToSection = (e, sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <footer className="relative bg-[#07110b]/95 border-t border-primary-500/20 text-gray-300 pt-12 pb-7 overflow-hidden z-10 backdrop-blur-xl">
      {/* Subtle green glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-primary-500/50 to-transparent blur-sm" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-10 items-start">
          {/* Brand Column */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center">
              <Link
                to="/"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center"
              >
                <img
                  src="/logo.png"
                  alt="KrishiDhara Logo"
                  className="h-8 sm:h-9 w-auto object-contain drop-shadow-lg"
                />
              </Link>
            </div>
            <p className="text-gray-400 font-light leading-relaxed text-sm">
              Empowering India&apos;s agricultural ecosystem through digital innovation. Connecting farmers, labour, and dealers seamlessly.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="#about"
                onClick={(e) => scrollToSection(e, "about")}
                aria-label="Website"
                className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-primary-500/20 hover:border-primary-500/50 hover:text-primary-400 transition-all text-gray-400"
              >
                <Globe className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.origin).catch(() => {});
                  }
                  toast.success("Link copied to clipboard");
                }}
                aria-label="Share KrishiDhara"
                className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-primary-500/20 hover:border-primary-500/50 hover:text-primary-400 transition-all text-gray-400 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <a
                href="mailto:support@krishidhara.in"
                aria-label="Contact Phone or Email"
                className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-primary-500/20 hover:border-primary-500/50 hover:text-primary-400 transition-all text-gray-400"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href="#ecosystem"
                onClick={(e) => scrollToSection(e, "ecosystem")}
                aria-label="Regional Network"
                className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-primary-500/20 hover:border-primary-500/50 hover:text-primary-400 transition-all text-gray-400"
              >
                <MapPin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Portals */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Platform Portals</h3>
            <ul className="flex flex-col gap-3 text-sm">
              <li>
                <Link to="/register" className="hover:text-primary-400 transition-colors inline-flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 text-primary-500 shrink-0" /> Farmers Portal
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-primary-400 transition-colors inline-flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 text-primary-500 shrink-0" /> Labour Network
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-primary-400 transition-colors inline-flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 text-primary-500 shrink-0" /> Dealers Market
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Resources</h3>
            <ul className="flex flex-col gap-3 text-sm">
              <li>
                <a
                  href="#about"
                  onClick={(e) => scrollToSection(e, "about")}
                  className="hover:text-primary-300 transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => scrollToSection(e, "how-it-works")}
                  className="hover:text-primary-300 transition-colors"
                >
                  How it Works
                </a>
              </li>
              <li>
                <a
                  href="#ecosystem"
                  onClick={(e) => scrollToSection(e, "ecosystem")}
                  className="hover:text-primary-300 transition-colors"
                >
                  Ecosystem Portals
                </a>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary-300 transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <a href="mailto:support@krishidhara.in" className="hover:text-primary-300 transition-colors">
                  Contact Support
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Stay Updated</h3>
            <p className="text-gray-400 mb-3.5 font-light text-sm leading-relaxed">
              Subscribe for weekly mandi prices and weather alerts in your region.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address for updates"
                  className="w-full bg-white/10 border border-white/15 rounded-xl py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400/70 focus:ring-2 focus:ring-primary-400/25 transition-all"
                />
              </div>
              <button
                type="submit"
                aria-label="Subscribe"
                className="bg-primary-600 hover:bg-primary-500 text-white p-2.5 rounded-xl transition-all shadow-md hover:scale-105 active:scale-95 cursor-pointer shrink-0"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-gray-400">
          <p>© {new Date().getFullYear()} KrishiDhara. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => toast("Your data is protected under KrishiDhara Privacy Policy.")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => toast("KrishiDhara Terms of Service apply to all registered users.")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
