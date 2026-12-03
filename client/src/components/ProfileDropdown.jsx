import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getProfileImageUrl } from "./ProfileAvatar";
import { User, LogOut, ChevronDown, Edit3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import EditProfileModal from "./EditProfileModal";

/**
 * ProfileDropdown — Shared header profile avatar & name trigger
 * with dropdown menu containing "My Profile", "Edit Profile", and "Logout".
 * Follows the Dealer Dashboard profile dropdown design, styling, positioning,
 * and functionality.
 * Closes on outside click, option selection, or Escape key.
 */
const ProfileDropdown = ({
  role = "farmer",
  roleLabel,
  profileSubtitle = "Personal & Farm Details",
  onProfileClick,
  onEditProfileClick,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "KD";
  const avatarUrl = user?.profilePicture ? getProfileImageUrl(user.profilePicture) : null;
  const displayRole =
    roleLabel ||
    (role === "farmer"
      ? t("register.farmer", "Farmer")
      : role === "labour"
      ? t("register.labour", "Worker")
      : role);

  const handleProfileClick = () => {
    setIsOpen(false);
    if (onProfileClick) {
      onProfileClick();
    } else if (role === "dealer") {
      navigate("/dealer/profile");
    }
  };

  const handleEditProfileClick = () => {
    setIsOpen(false);
    if (onEditProfileClick) {
      onEditProfileClick();
    } else {
      setIsEditModalOpen(true);
    }
  };

  const handleLogoutClick = async () => {
    setIsOpen(false);
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        {/* Trigger: Profile Picture + Name + Chevron */}
        <button
          type="button"
          id={`${role}-profile-dropdown-trigger`}
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-label={`${displayRole} profile menu`}
          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-2xl bg-white/10 hover:bg-white/20 active:bg-white/25 transition-all duration-200 border border-white/20 focus:outline-none focus:ring-2 focus:ring-primary-400/50 cursor-pointer backdrop-blur-md"
        >
          {/* Avatar */}
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-white/30 bg-black/40 flex items-center justify-center shrink-0 shadow-sm">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`${user?.firstName || displayRole}'s profile`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-primary-500 to-emerald-600 flex items-center justify-center text-white font-bold text-xs sm:text-sm tracking-wider select-none shadow-inner">
                {initials}
              </div>
            )}
          </div>

          {/* Name */}
          <span className="hidden sm:inline-block text-sm text-white font-semibold max-w-[140px] truncate">
            {user?.firstName} {user?.lastName}
          </span>

          {/* Chevron icon */}
          <ChevronDown
            className={`w-4 h-4 text-white/70 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-white" : ""
            }`}
          />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div
            id={`${role}-profile-dropdown-menu`}
            role="menu"
            aria-orientation="vertical"
            className="absolute right-0 mt-2 w-64 bg-[#0d1d13]/95 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl p-2 z-50 text-white animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Header Info */}
            <div className="px-3 py-2.5 bg-white/5 rounded-xl border border-white/10 mb-2">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-sm font-bold text-white truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 border border-primary-400/30">
                  {displayRole}
                </span>
              </div>
              <p className="text-xs text-white/60 truncate">{user?.email || user?.mobile}</p>
            </div>

            {/* Option 1: My Profile */}
            <button
              type="button"
              id={`${role}-profile-menu-item`}
              role="menuitem"
              onClick={handleProfileClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white transition-all duration-150 cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-primary-500/20 border border-primary-400/30 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-primary-400" />
              </div>
              <div>
                <p className="font-semibold text-sm text-white">
                  {t("dashboard.navMyProfile", "My Profile")}
                </p>
                <p className="text-[11px] text-white/55">{profileSubtitle}</p>
              </div>
            </button>

            <div className="my-1.5 h-px bg-white/10" />

            {/* Option 2: Edit Profile */}
            <button
              type="button"
              id={`${role}-edit-profile-menu-item`}
              role="menuitem"
              onClick={handleEditProfileClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white transition-all duration-150 cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
                <Edit3 className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="font-semibold text-sm text-white">
                  {t("dashboard.editProfile", "Edit Profile")}
                </p>
                <p className="text-[11px] text-white/55">Update personal details</p>
              </div>
            </button>

            <div className="my-1.5 h-px bg-white/10" />

            {/* Option 3: Logout */}
            <button
              type="button"
              id={`${role}-logout-menu-item`}
              role="menuitem"
              onClick={handleLogoutClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/15 transition-all duration-150 cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-red-500/20 border border-red-400/30 flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4 text-red-400" />
              </div>
              <div>
                <p className="font-semibold text-sm text-red-300">
                  {t("dashboard.logout", "Logout")}
                </p>
                <p className="text-[11px] text-red-400/75">Sign out of your session</p>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />
    </>
  );
};

export default ProfileDropdown;
