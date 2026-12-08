import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import DashboardBackground from "../../components/ui/DashboardBackground";
import DashboardBrand from "../../components/ui/DashboardBrand";
import { useTranslation } from "react-i18next";
import { adminService } from "../../services/adminService";
import {
  Users,
  Tractor,
  Store,
  LogOut,
  Settings,
  TrendingUp,
  Activity,
  Menu,
  X,
  Search,
  CheckCircle,
  XCircle,
  Trash2,
  RefreshCw,
  MessageSquareWarning,
  ShieldCheck,
  Globe,
  Star,
} from "lucide-react";
import toast from "react-hot-toast";
import ReportsComplaints from "./ReportsComplaints";
import AdminRatingStats from "./AdminRatingStats";

const AdminDashboard = () => {
  const { authUser, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "users" | "complaints" | "settings"
  const [activityRange, setActivityRange] = useState("Last 7 days");

  // Data state
  const [stats, setStats] = useState({ farmers: 0, labours: 0, dealers: 0, activeUsers: 0 });
  const [ratingStats, setRatingStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingRatings, setIsLoadingRatings] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  // Filter state for users
  const [userFilters, setUserFilters] = useState({ role: "", status: "", search: "" });

  useEffect(() => {
    fetchStats();
    fetchRatingStats();
  }, []);

  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers();
    } else if (activeTab === "ratings") {
      fetchRatingStats();
    }
  }, [activeTab, userFilters]);

  const fetchRatingStats = async () => {
    setIsLoadingRatings(true);
    try {
      const res = await adminService.getRatingStats();
      if (res.success) {
        setRatingStats(res.data);
      }
    } catch {
      toast.error("Failed to fetch platform rating statistics");
    } finally {
      setIsLoadingRatings(false);
    }
  };

  const fetchStats = async () => {
    setIsLoadingStats(true);
    try {
      const res = await adminService.getDashboardStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch {
      toast.error("Failed to fetch dashboard stats");
    } finally {
      setIsLoadingStats(false);
    }
  };

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const res = await adminService.getAllUsers(userFilters);
      if (res.success) {
        setUsers(res.data.users);
      }
    } catch {
      toast.error("Failed to fetch users");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      navigate("/login");
    } catch {
      toast.error("Failed to logout");
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    try {
      const res = await adminService.updateUserStatus(userId, newStatus);
      if (res.success) {
        toast.success(res.message);
        setUsers(users.map((u) => (u._id === userId ? { ...u, status: newStatus } : u)));
        fetchStats();
      }
    } catch {
      toast.error("Failed to update user status");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to permanently delete this user?")) return;
    try {
      const res = await adminService.deleteUser(userId);
      if (res.success) {
        toast.success(res.message);
        setUsers(users.filter((u) => u._id !== userId));
        fetchStats();
      }
    } catch {
      toast.error("Failed to delete user");
    }
  };

  const statCards = [
    {
      title: "Total Farmers",
      value: stats.farmers,
      icon: Tractor,
      color: "text-blue-400",
      bg: "bg-blue-500/15 border border-blue-400/20",
    },
    {
      title: "Total Labourers",
      value: stats.labours,
      icon: Users,
      color: "text-orange-400",
      bg: "bg-orange-500/15 border border-orange-400/20",
    },
    {
      title: "Total Dealers",
      value: stats.dealers,
      icon: Store,
      color: "text-purple-400",
      bg: "bg-purple-500/15 border border-purple-400/20",
    },
    {
      title: "Active Users",
      value: stats.activeUsers,
      icon: Activity,
      color: "text-primary-400",
      bg: "bg-primary-500/15 border border-primary-400/20",
    },
  ];

  const navItems = [
    { id: "overview", label: "Dashboard", icon: TrendingUp },
    { id: "ratings", label: "Rating Statistics", icon: Star },
    { id: "users", label: "User Management", icon: Users },
    { id: "complaints", label: "Complaint Management", icon: MessageSquareWarning },
    { id: "settings", label: "System Settings", icon: Settings },
  ];

  const selectTab = (id) => {
    setActiveTab(id);
    setIsSidebarOpen(false);
  };

  const pageTitle =
    activeTab === "overview"
      ? "Overview"
      : activeTab === "ratings"
      ? "Rating Statistics"
      : activeTab === "users"
      ? "User Management"
      : activeTab === "complaints"
      ? "Complaint Management"
      : "System Settings";

  return (
    <DashboardBackground overlayClassName="bg-gradient-to-br from-[#07110b]/80 via-[#102015]/60 to-[#07110b]/85">
      <div className="min-h-screen flex text-white relative z-10 font-sans">
        {/* Mobile Sidebar Backdrop */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar — Fixed on desktop & slide-over on mobile */}
        <aside
          className={`fixed top-0 left-0 h-screen w-64 shrink-0 bg-black/60 backdrop-blur-xl border-r border-white/10 transition-transform duration-300 z-50 ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="p-4 flex flex-col h-full overflow-hidden">
            <div className="flex items-center justify-between mb-5 px-1 shrink-0">
              <DashboardBrand />
              <button
                type="button"
                className="lg:hidden text-white/70 hover:text-white p-1"
                onClick={() => setIsSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <X size={22} />
              </button>
            </div>

            <nav className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer text-left ${
                      isActive
                        ? "bg-white/15 text-primary-400 border border-white/10 shadow-md"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Bottom Red Logout & Admin Badge — always visible inside viewport */}
            <div className="shrink-0 mt-3 border-t border-white/10 pt-3.5 space-y-2.5">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-red-500/20 cursor-pointer"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
              <div className="px-3.5 py-2.5 bg-black/35 rounded-xl border border-white/10">
                <p className="text-xs font-bold text-white">Admin</p>
                <p className="text-xs text-white/60 truncate mt-0.5">
                  {authUser?.firstName} {authUser?.lastName}
                </p>
                <p className="text-[11px] text-white/45 truncate">{authUser?.email}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 lg:pl-64 pt-16 flex flex-col">
          {/* Top Header */}
          <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 flex items-center justify-between px-5 sm:px-8 bg-black/45 backdrop-blur-xl border-b border-white/10 z-30">
            <div className="flex items-center gap-4">
              <button
                type="button"
                className="lg:hidden text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-2xl font-bold text-white tracking-tight">{pageTitle}</h1>
            </div>

            <button
              type="button"
              onClick={() => {
                if (activeTab === "users") fetchUsers();
                else if (activeTab === "ratings") fetchRatingStats();
                else {
                  fetchStats();
                  fetchRatingStats();
                }
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-medium text-white/90 transition cursor-pointer"
              title="Refresh data"
            >
              <RefreshCw
                size={15}
                className={
                  isLoadingStats || isLoadingUsers || isLoadingRatings
                    ? "animate-spin text-primary-400"
                    : "text-primary-400"
                }
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </header>

          <div className="p-5 sm:p-8 flex-1">
            {activeTab === "overview" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="mb-8">
                  <h2 className="text-3xl font-extrabold text-white mb-1 drop-shadow">
                    Welcome back{authUser?.firstName ? ` ${authUser.firstName}` : ""} ! 👋
                  </h2>
                  <p className="text-white/70 font-normal">
                    Here&apos;s what&apos;s happening in KrishiDhara today.
                  </p>
                </div>

                {/* Stat Cards — Matching Reference Screenshot 1 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                  {statCards.map((stat, idx) => (
                    <div
                      key={idx}
                      className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-6 flex items-center gap-5 hover:bg-black/50 hover:border-primary-400/35 transition-all shadow-xl"
                    >
                      <div className={`h-14 w-14 rounded-xl ${stat.bg} flex items-center justify-center ${stat.color} shrink-0`}>
                        <stat.icon size={28} />
                      </div>
                      <div>
                        <p className="text-white/65 text-sm font-medium mb-1">{stat.title}</p>
                        <p className="text-3xl font-bold text-white">
                          {isLoadingStats ? "..." : stat.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Registration Activity + System Health */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-2 backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-6 min-h-[380px] shadow-xl">
                    <div className="flex items-center justify-between mb-6 gap-3">
                      <h3 className="text-lg font-bold text-white">Registration Activity</h3>
                      <select
                        value={activityRange}
                        onChange={(e) => setActivityRange(e.target.value)}
                        className="bg-black/55 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white/90 focus:outline-none focus:border-primary-400 cursor-pointer"
                      >
                        <option value="Last 7 days" className="bg-[#102015] text-white">Last 7 days</option>
                        <option value="Last 30 days" className="bg-[#102015] text-white">Last 30 days</option>
                        <option value="This Year" className="bg-[#102015] text-white">This Year</option>
                      </select>
                    </div>
                    <div className="flex flex-col items-center justify-center h-[280px] border border-white/10 rounded-2xl bg-white/5 p-6 text-center">
                      <div className="grid grid-cols-3 gap-6 w-full max-w-md mb-6">
                        <div className="bg-black/30 rounded-xl p-3 border border-white/10">
                          <p className="text-xs text-white/55">Farmers</p>
                          <p className="text-xl font-bold text-blue-400 mt-1">{isLoadingStats ? "..." : stats.farmers}</p>
                        </div>
                        <div className="bg-black/30 rounded-xl p-3 border border-white/10">
                          <p className="text-xs text-white/55">Labourers</p>
                          <p className="text-xl font-bold text-orange-400 mt-1">{isLoadingStats ? "..." : stats.labours}</p>
                        </div>
                        <div className="bg-black/30 rounded-xl p-3 border border-white/10">
                          <p className="text-xs text-white/55">Dealers</p>
                          <p className="text-xl font-bold text-purple-400 mt-1">{isLoadingStats ? "..." : stats.dealers}</p>
                        </div>
                      </div>
                      <p className="text-white/50 text-sm font-medium flex items-center gap-2">
                        <Activity size={18} className="text-primary-400" />
                        <span>Live platform breakdown ({activityRange})</span>
                      </p>
                    </div>
                  </div>

                  <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-6 min-h-[380px] shadow-xl">
                    <h3 className="text-lg font-bold text-white mb-6">System Health</h3>
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-primary-500/15 border border-primary-400/25 flex items-center gap-4">
                        <CheckCircle className="text-primary-400 shrink-0" size={24} />
                        <div>
                          <p className="font-semibold text-primary-300">Database Connected</p>
                          <p className="text-xs text-primary-300/75">MongoDB Cluster Active</p>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center gap-4">
                        <Activity className="text-blue-400 shrink-0" size={24} />
                        <div>
                          <p className="font-semibold text-blue-300">API Server Active</p>
                          <p className="text-xs text-blue-300/75">All endpoints healthy</p>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-4">
                        <ShieldCheck className="text-emerald-400 shrink-0" size={24} />
                        <div>
                          <p className="font-semibold text-white">Role Access Enforced</p>
                          <p className="text-xs text-white/60">JWT + RBAC enabled</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rating Statistics Section inside Overview */}
                <div className="mt-8">
                  <AdminRatingStats
                    ratingStats={ratingStats}
                    loading={isLoadingRatings}
                    onRefresh={fetchRatingStats}
                    compact
                  />
                </div>
              </div>
            )}

            {activeTab === "ratings" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <AdminRatingStats
                  ratingStats={ratingStats}
                  loading={isLoadingRatings}
                  onRefresh={fetchRatingStats}
                />
              </div>
            )}

            {activeTab === "users" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Filter Bar */}
                <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-4 mb-6 shadow-xl flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full md:w-96">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45" size={18} />
                    <input
                      type="text"
                      placeholder="Search users by name, email, or mobile..."
                      className="w-full bg-white/10 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/45 focus:outline-none focus:ring-2 focus:ring-primary-400/40 focus:border-primary-400 transition-colors"
                      value={userFilters.search}
                      onChange={(e) => setUserFilters({ ...userFilters, search: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-wrap gap-3 w-full md:w-auto">
                    <select
                      className="bg-black/50 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary-400 flex-1 md:flex-none font-medium cursor-pointer"
                      value={userFilters.role}
                      onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
                    >
                      <option value="" className="bg-[#102015] text-white">All Roles</option>
                      <option value="farmer" className="bg-[#102015] text-white">Farmers</option>
                      <option value="labour" className="bg-[#102015] text-white">Labourers</option>
                      <option value="dealer" className="bg-[#102015] text-white">Dealers</option>
                      <option value="admin" className="bg-[#102015] text-white">Admins</option>
                    </select>
                    <select
                      className="bg-black/50 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary-400 flex-1 md:flex-none font-medium cursor-pointer"
                      value={userFilters.status}
                      onChange={(e) => setUserFilters({ ...userFilters, status: e.target.value })}
                    >
                      <option value="" className="bg-[#102015] text-white">All Statuses</option>
                      <option value="active" className="bg-[#102015] text-white">Active</option>
                      <option value="inactive" className="bg-[#102015] text-white">Inactive</option>
                    </select>
                  </div>
                </div>

                {/* Users Table */}
                <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-white/60 uppercase bg-black/35 border-b border-white/10 font-bold">
                        <tr>
                          <th className="px-6 py-4 font-bold">User</th>
                          <th className="px-6 py-4 font-bold">Contact Info</th>
                          <th className="px-6 py-4 font-bold">Role</th>
                          <th className="px-6 py-4 font-bold">Status</th>
                          <th className="px-6 py-4 font-bold">Joined</th>
                          <th className="px-6 py-4 text-right font-bold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {isLoadingUsers ? (
                          <tr>
                            <td colSpan="6" className="px-6 py-10 text-center text-white/65">
                              <RefreshCw className="mx-auto animate-spin mb-2 text-primary-400" size={24} />
                              Loading users...
                            </td>
                          </tr>
                        ) : users.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="px-6 py-10 text-center text-white/55">
                              No users found matching your filters.
                            </td>
                          </tr>
                        ) : (
                          users.map((user) => (
                            <tr key={user._id} className="hover:bg-white/5 transition-colors group">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-400 to-emerald-600 flex items-center justify-center font-bold text-white shadow-md text-xs shrink-0">
                                    {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-white">{user.firstName} {user.lastName}</p>
                                    <p className="text-xs text-white/45">ID: {user._id.substring(user._id.length - 6)}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <p className="truncate max-w-[180px] font-medium text-white/90">{user.email}</p>
                                <p className="text-white/55 text-xs mt-0.5">{user.mobile}</p>
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize border ${
                                    user.role === "farmer"
                                      ? "bg-blue-500/15 text-blue-300 border-blue-400/30"
                                      : user.role === "labour"
                                      ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                                      : user.role === "dealer"
                                      ? "bg-purple-500/15 text-purple-300 border-purple-400/30"
                                      : "bg-red-500/15 text-red-300 border-red-400/30"
                                  }`}
                                >
                                  {user.role}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                    user.status === "active"
                                      ? "bg-primary-500/15 text-primary-300 border-primary-400/30"
                                      : "bg-red-500/15 text-red-300 border-red-400/30"
                                  }`}
                                >
                                  {user.status === "active" ? <CheckCircle size={12} /> : <XCircle size={12} />}
                                  {user.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-white/70 font-medium">
                                {new Date(user.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleStatus(user._id, user.status)}
                                    className="p-1.5 rounded-lg hover:bg-white/10 text-white/75 hover:text-white transition-colors cursor-pointer"
                                    title={user.status === "active" ? "Deactivate User" : "Activate User"}
                                  >
                                    {user.status === "active" ? <XCircle size={16} /> : <CheckCircle size={16} />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteUser(user._id)}
                                    className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                                    title="Delete User"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "complaints" && <ReportsComplaints />}

            {activeTab === "settings" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-3xl space-y-6">
                <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-6 shadow-xl">
                  <h2 className="text-xl font-bold text-white mb-1">System Settings</h2>
                  <p className="text-sm text-white/65 mb-6">
                    Platform configuration and active KrishiDhara service status.
                  </p>
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <ShieldCheck className="text-primary-400 w-5 h-5 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-white">Passwordless OTP Authentication</p>
                          <p className="text-xs text-white/55">Email OTP verification active for all user roles</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-500/20 text-primary-300 border border-primary-400/30">
                        Enabled
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Globe className="text-primary-400 w-5 h-5 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-white">Multilingual Support</p>
                          <p className="text-xs text-white/55">English, Hindi, Marathi, Gujarati & Tamil translations active</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-500/20 text-primary-300 border border-primary-400/30">
                        5 Languages
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rating Statistics Section inside Overview */}
                <div className="mt-8">
                  <AdminRatingStats
                    ratingStats={ratingStats}
                    loading={isLoadingRatings}
                    onRefresh={fetchRatingStats}
                    compact
                  />
                </div>
              </div>
            )}

            {activeTab === "ratings" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <AdminRatingStats
                  ratingStats={ratingStats}
                  loading={isLoadingRatings}
                  onRefresh={fetchRatingStats}
                />
              </div>
            )}
          </div>
        </main>
      </div>
    </DashboardBackground>
  );
};

export default AdminDashboard;
