import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { complaintService } from "../../services/complaintService";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUS_STYLES,
} from "../../constants/supportCategories";
import {
  AlertCircle,
  Clock,
  Activity,
  CheckCircle,
  XCircle,
  Search,
  Eye,
  X,
  RefreshCw,
  FileText,
  User,
  Save,
  ChevronDown,
  Trash2,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

const legacyCategoryLabels = {
  fraud: "Fraud",
  payment: "Payment Issue",
  behavior: "Inappropriate Behavior",
  quality: "Quality Issue",
  app_issue: "App / Technical Issue",
  other: "Other",
};

const getCategoryLabel = (cat) => legacyCategoryLabels[cat] || cat;

const ReportsComplaints = () => {
  // Stats & data
  const [stats, setStats] = useState({
    total: 0,
    submitted: 0,
    underReview: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
  });
  const [complaints, setComplaints] = useState([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingList, setIsLoadingList] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    search: "",
    role: "all",
    category: "all",
    status: "all",
  });

  // Modal inspection & edit state
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalForm, setModalForm] = useState({
    status: "Submitted",
    priority: "medium",
    adminResponse: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  // Delete modal state
  const [complaintToDelete, setComplaintToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchStats = useCallback(async () => {
    setIsLoadingStats(true);
    try {
      const res = await complaintService.getComplaintStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch {
      toast.error("Failed to load complaint statistics");
    } finally {
      setIsLoadingStats(false);
    }
  }, []);

  const fetchComplaints = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const res = await complaintService.getAllComplaints(filters);
      if (res.success) {
        setComplaints(res.data.complaints || []);
      }
    } catch {
      toast.error("Failed to load complaints");
    } finally {
      setIsLoadingList(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchComplaints();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchComplaints]);

  const handleOpenModal = (complaint) => {
    setSelectedComplaint(complaint);
    setModalForm({
      status: complaint.status || "Submitted",
      priority: complaint.priority || "medium",
      adminResponse: complaint.adminResponse || complaint.adminNote || "",
    });
  };

  const handleCloseModal = () => {
    if (isSaving) return;
    setSelectedComplaint(null);
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setIsSaving(true);
    try {
      const res = await complaintService.updateComplaint(selectedComplaint._id, {
        status: modalForm.status,
        priority: modalForm.priority,
        adminResponse: modalForm.adminResponse,
      });
      if (res.success) {
        toast.success("Complaint updated successfully");
        const updated = res.data.complaint;
        setComplaints((prev) =>
          prev.map((c) => (c._id === updated._id ? updated : c))
        );
        setSelectedComplaint(updated);
        fetchStats();
        handleCloseModal();
      }
    } catch (error) {
      toast.error(error.message || "Failed to update complaint");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDeleteModal = (complaint) => {
    setComplaintToDelete(complaint);
  };

  const handleCloseDeleteModal = () => {
    if (isDeleting) return;
    setComplaintToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!complaintToDelete) return;

    setIsDeleting(true);
    try {
      const res = await complaintService.deleteComplaint(complaintToDelete._id);
      if (res.success) {
        toast.success(res.message || "Complaint deleted successfully");
        setComplaints((prev) => prev.filter((c) => c._id !== complaintToDelete._id));
        if (selectedComplaint && selectedComplaint._id === complaintToDelete._id) {
          setSelectedComplaint(null);
        }
        setComplaintToDelete(null);
        fetchStats();
        fetchComplaints();
      } else {
        toast.error(res.message || "Failed to delete complaint");
      }
    } catch (error) {
      toast.error(error.message || "Failed to delete complaint");
    } finally {
      setIsDeleting(false);
    }
  };

  const statCards = [
    {
      title: "Total Complaints",
      value: stats.total,
      icon: AlertCircle,
      color: "text-white",
      bg: "bg-white/10",
      border: "border-white/20",
    },
    {
      title: "Submitted",
      value: stats.submitted,
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/15",
      border: "border-amber-400/25",
    },
    {
      title: "Under Review",
      value: stats.underReview,
      icon: Activity,
      color: "text-sky-400",
      bg: "bg-sky-500/15",
      border: "border-sky-400/25",
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: Loader2,
      color: "text-purple-400",
      bg: "bg-purple-500/15",
      border: "border-purple-400/25",
    },
    {
      title: "Resolved",
      value: stats.resolved,
      icon: CheckCircle,
      color: "text-primary-400",
      bg: "bg-primary-500/15",
      border: "border-primary-400/25",
    },
    {
      title: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-400",
      bg: "bg-red-500/15",
      border: "border-red-400/25",
    },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-white">
      {/* Top Heading & Refresh */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Complaint Management
          </h2>
          <p className="text-sm text-white/65 font-normal">
            Review user support tickets, filter by role or category, update statuses, and send official responses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            fetchStats();
            fetchComplaints();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-semibold text-white shadow-sm transition-all self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw
            size={16}
            className={isLoadingList ? "animate-spin text-primary-400" : "text-primary-400"}
          />
          Refresh Data
        </button>
      </div>

      {/* 6 Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4 mb-7">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-4 flex flex-col gap-3 hover:border-primary-400/40 hover:bg-black/50 transition-all shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div
                className={`h-9 w-9 rounded-xl ${stat.bg} ${stat.border} border flex items-center justify-center ${stat.color} shrink-0`}
              >
                <stat.icon size={18} />
              </div>
              <p className="text-2xl font-extrabold text-white">
                {isLoadingStats ? "..." : stat.value}
              </p>
            </div>
            <p className="text-white/65 text-xs font-bold uppercase tracking-wide">
              {stat.title}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl p-4 mb-6 shadow-xl flex flex-col xl:flex-row gap-3 items-stretch xl:items-center justify-between">
        {/* Search by Complaint ID or User Name */}
        <div className="relative flex-1 min-w-0 xl:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45" size={18} />
          <input
            type="text"
            placeholder="Search by complaint ID or user name..."
            className="w-full bg-white/10 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/45 focus:outline-none focus:ring-2 focus:ring-primary-400/40 focus:border-primary-400 transition-colors"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>

        {/* Dropdown Filters: Role, Category, Status */}
        <div className="flex flex-wrap gap-3">
          {/* Role Filter */}
          <div className="relative flex-1 sm:flex-none min-w-[140px]">
            <select
              className="w-full bg-black/50 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary-400 appearance-none pr-9 cursor-pointer font-medium"
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
              aria-label="Filter by user role"
            >
              <option value="all" className="bg-[#102015] text-white">All Roles</option>
              <option value="Farmer" className="bg-[#102015] text-white">Farmer</option>
              <option value="Dealer" className="bg-[#102015] text-white">Dealer</option>
              <option value="Worker" className="bg-[#102015] text-white">Worker</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
          </div>

          {/* Category Filter */}
          <div className="relative flex-1 sm:flex-none min-w-[200px]">
            <select
              className="w-full bg-black/50 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary-400 appearance-none pr-9 cursor-pointer font-medium"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              aria-label="Filter by category"
            >
              <option value="all" className="bg-[#102015] text-white">All Categories</option>
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#102015] text-white">
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative flex-1 sm:flex-none min-w-[160px]">
            <select
              className="w-full bg-black/50 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary-400 appearance-none pr-9 cursor-pointer font-medium"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              aria-label="Filter by status"
            >
              <option value="all" className="bg-[#102015] text-white">All Statuses</option>
              <option value="Submitted" className="bg-[#102015] text-white">Submitted</option>
              <option value="Under Review" className="bg-[#102015] text-white">Under Review</option>
              <option value="In Progress" className="bg-[#102015] text-white">In Progress</option>
              <option value="Resolved" className="bg-[#102015] text-white">Resolved</option>
              <option value="Rejected" className="bg-[#102015] text-white">Rejected</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="backdrop-blur-xl bg-black/40 border border-white/15 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-white/60 uppercase bg-black/35 border-b border-white/10 font-bold tracking-wider">
              <tr>
                <th className="px-5 py-4 font-bold">Complaint ID</th>
                <th className="px-5 py-4 font-bold">User &amp; Role</th>
                <th className="px-5 py-4 font-bold">Category &amp; Details</th>
                <th className="px-5 py-4 font-bold">Status</th>
                <th className="px-5 py-4 font-bold">Submitted Date</th>
                <th className="px-5 py-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {isLoadingList ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-white/65">
                    <RefreshCw className="mx-auto animate-spin mb-3 text-primary-400" size={28} />
                    <p className="font-semibold">Loading complaints...</p>
                  </td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-white/60">
                    <div className="max-w-md mx-auto flex flex-col items-center">
                      <div className="h-16 w-16 rounded-2xl bg-white/10 flex items-center justify-center mb-4 text-white/50 border border-white/15">
                        <FileText size={32} />
                      </div>
                      <p className="text-base font-bold text-white mb-1">No complaints found</p>
                      <p className="text-xs text-white/55">
                        There are currently no support tickets matching your filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                complaints.map((item) => {
                  const statusCls =
                    COMPLAINT_STATUS_STYLES[item.status] || COMPLAINT_STATUS_STYLES.Submitted;
                  const roleLabel = item.userRole || item.raisedBy?.role || "User";

                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-white/5 transition-colors group"
                    >
                      {/* Complaint ID */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="font-mono text-xs font-bold text-primary-300 bg-primary-500/15 border border-primary-400/30 px-2.5 py-1 rounded-lg">
                          {item.complaintId}
                        </span>
                      </td>

                      {/* User & Role */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white">{item.userName}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              roleLabel.toLowerCase() === "farmer"
                                ? "bg-blue-500/15 text-blue-300 border-blue-400/30"
                                : roleLabel.toLowerCase() === "dealer"
                                ? "bg-purple-500/15 text-purple-300 border-purple-400/30"
                                : "bg-amber-500/15 text-amber-300 border-amber-400/30"
                            }`}
                          >
                            {roleLabel}
                          </span>
                        </div>
                        {item.raisedBy?.mobile && (
                          <p className="text-xs text-white/50 mt-0.5">{item.raisedBy.mobile}</p>
                        )}
                      </td>

                      {/* Category & Description Preview */}
                      <td className="px-5 py-4 max-w-xs">
                        <p className="font-bold text-white truncate group-hover:text-primary-300 transition-colors">
                          {getCategoryLabel(item.category)}
                        </p>
                        <p className="text-xs text-white/60 truncate mt-0.5">
                          {item.description || "No additional description provided"}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${statusCls}`}
                        >
                          {item.status === "Resolved" ? (
                            <CheckCircle size={12} />
                          ) : item.status === "Under Review" || item.status === "In Progress" ? (
                            <Activity size={12} />
                          ) : item.status === "Rejected" ? (
                            <XCircle size={12} />
                          ) : (
                            <Clock size={12} />
                          )}
                          {item.status}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 text-xs text-white/60 whitespace-nowrap font-medium">
                        {new Date(item.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg text-xs font-bold text-white transition-all shadow-sm cursor-pointer"
                            title="View Details & Respond"
                          >
                            <Eye size={14} />
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenDeleteModal(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-400/30 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer"
                            title="Delete Complaint"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details & Action Modal */}
      {selectedComplaint &&
        createPortal(
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] animate-in fade-in duration-200">
            <div className="bg-[#0e1d13]/95 backdrop-blur-2xl border border-white/20 rounded-3xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto relative text-white">
              {/* Modal Header */}
              <div className="flex items-start justify-between pb-4 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="font-mono text-xs font-bold text-primary-300 bg-primary-500/20 border border-primary-400/30 px-2.5 py-0.5 rounded-full">
                      {selectedComplaint.complaintId}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15">
                      {selectedComplaint.userRole}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-white">
                    {getCategoryLabel(selectedComplaint.category)}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="text-white/55 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="py-5 space-y-5">
                {/* Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white/5 p-4 rounded-xl border border-white/10 text-xs">
                  <div>
                    <p className="text-white/55 mb-1 font-semibold">Submitted By</p>
                    <p className="font-bold text-white">
                      {selectedComplaint.userName} ({selectedComplaint.userRole})
                    </p>
                  </div>
                  <div>
                    <p className="text-white/55 mb-1 font-semibold">Date Submitted</p>
                    <p className="font-bold text-white">
                      {new Date(selectedComplaint.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/55 mb-1 font-semibold">Resolution Date</p>
                    <p className="font-bold text-white">
                      {selectedComplaint.resolvedAt
                        ? new Date(selectedComplaint.resolvedAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "Not Resolved"}
                    </p>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h4 className="text-xs font-bold uppercase text-white/60 tracking-wider mb-2">
                    User Issue Description
                  </h4>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-white/90 leading-relaxed whitespace-pre-wrap">
                    {selectedComplaint.description || "No additional description provided by the user."}
                  </div>
                </div>

                {/* User Contact Details */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider text-primary-400">
                    <User size={14} />
                    User Account Info
                  </div>
                  {selectedComplaint.raisedBy ? (
                    <div className="grid sm:grid-cols-2 gap-2 text-xs">
                      <p className="text-white/65">
                        Name:{" "}
                        <span className="font-semibold text-white">
                          {selectedComplaint.raisedBy.firstName} {selectedComplaint.raisedBy.lastName}
                        </span>
                      </p>
                      <p className="text-white/65">
                        Role:{" "}
                        <span className="capitalize font-semibold text-white">
                          {selectedComplaint.userRole}
                        </span>
                      </p>
                      <p className="text-white/65">
                        Phone:{" "}
                        <span className="font-semibold text-white">
                          {selectedComplaint.raisedBy.mobile || "—"}
                        </span>
                      </p>
                      <p className="text-white/65 truncate">
                        Email:{" "}
                        <span className="font-semibold text-white">
                          {selectedComplaint.raisedBy.email || "—"}
                        </span>
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-white/45 italic">User details unavailable.</p>
                  )}
                </div>

                {/* Admin Resolution Form */}
                <form onSubmit={handleSaveChanges} className="space-y-4 pt-2 border-t border-white/10">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Save size={16} className="text-primary-400" />
                    Update Status &amp; Send Response
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-white/80 mb-1.5">
                        Complaint Status
                      </label>
                      <select
                        className="w-full bg-black/50 border border-white/20 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary-400 font-medium cursor-pointer"
                        value={modalForm.status}
                        onChange={(e) => setModalForm({ ...modalForm, status: e.target.value })}
                      >
                        <option value="Submitted" className="bg-[#102015] text-white">Submitted</option>
                        <option value="Under Review" className="bg-[#102015] text-white">Under Review</option>
                        <option value="In Progress" className="bg-[#102015] text-white">In Progress</option>
                        <option value="Resolved" className="bg-[#102015] text-white">Resolved</option>
                        <option value="Rejected" className="bg-[#102015] text-white">Rejected</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white/80 mb-1.5">
                        Priority Level
                      </label>
                      <select
                        className="w-full bg-black/50 border border-white/20 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary-400 font-medium cursor-pointer"
                        value={modalForm.priority}
                        onChange={(e) => setModalForm({ ...modalForm, priority: e.target.value })}
                      >
                        <option value="low" className="bg-[#102015] text-white">Low</option>
                        <option value="medium" className="bg-[#102015] text-white">Medium</option>
                        <option value="high" className="bg-[#102015] text-white">High</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-1.5">
                      Admin Response / Resolution Message
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Write a helpful response or resolution update visible to the user..."
                      className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-sm text-white placeholder-white/40 focus:outline-none focus:border-primary-400 resize-none"
                      value={modalForm.adminResponse}
                      onChange={(e) => setModalForm({ ...modalForm, adminResponse: e.target.value })}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => handleOpenDeleteModal(selectedComplaint)}
                      disabled={isSaving}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-400/30 bg-red-500/15 hover:bg-red-500/25 text-xs font-bold text-red-300 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleCloseModal}
                        disabled={isSaving}
                        className="px-4 py-2.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-sm font-semibold text-white transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-primary-500/25 transition-all disabled:opacity-50 cursor-pointer"
                      >
                        {isSaving && <RefreshCw size={14} className="animate-spin" />}
                        Save Changes
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal */}
      {complaintToDelete &&
        createPortal(
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[9999] animate-in fade-in duration-200">
            <div className="bg-[#0e1d13]/95 backdrop-blur-2xl border border-red-400/30 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-white">
              <button
                type="button"
                onClick={handleCloseDeleteModal}
                disabled={isDeleting}
                className="absolute top-4 right-4 text-white/55 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-3.5 mb-4">
                <div className="h-12 w-12 rounded-xl bg-red-500/20 border border-red-400/30 flex items-center justify-center text-red-400 shrink-0">
                  <Trash2 size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Delete Complaint</h3>
                  <p className="text-xs text-primary-300 font-mono">
                    {complaintToDelete.complaintId}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <p className="text-sm text-white/75 leading-relaxed font-medium">
                  Are you sure you want to delete this complaint? This action cannot be undone.
                </p>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-xs space-y-1.5">
                  <div>
                    <span className="text-white/50">Category: </span>
                    <span className="font-bold text-white">
                      {getCategoryLabel(complaintToDelete.category)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-white/70">
                    <span>
                      User: <strong className="text-white">{complaintToDelete.userName}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Status: <strong className="text-white">{complaintToDelete.status}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseDeleteModal}
                  disabled={isDeleting}
                  className="px-4 py-2.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-sm font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-red-600/25 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isDeleting ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Delete Permanently
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ReportsComplaints;
