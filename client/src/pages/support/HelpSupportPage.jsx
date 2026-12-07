import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircleQuestion,
  KeyRound,
  LayoutDashboard,
  UserCog,
  ClipboardPlus,
  Users,
  Store,
  AlertCircle,
  Wrench,
  ShieldAlert,
  HelpCircle,
  CheckCircle2,
  Send,
  Loader2,
  Clock,
  Activity,
  XCircle,
  RefreshCw,
  MessageSquare,
  Calendar,
  Hash,
} from "lucide-react";
import toast from "react-hot-toast";
import { complaintService } from "../../services/complaintService";
import { COMPLAINT_STATUS_STYLES } from "../../constants/supportCategories";

const CATEGORY_CARDS = [
  {
    id: "Login / Registration Issues",
    label: "Login / Registration Issues",
    hint: "OTP, sign-in, or account setup help",
    icon: KeyRound,
  },
  {
    id: "Unable to Access My Dashboard",
    label: "Unable to Access My Dashboard",
    hint: "Role dashboard loading or access problem",
    icon: LayoutDashboard,
  },
  {
    id: "Profile Update Issues",
    label: "Profile Update Issues",
    hint: "Editing personal details, photo, or crops/skills",
    icon: UserCog,
  },
  {
    id: "Problem with Posting Requirements",
    label: "Problem with Posting Requirements",
    hint: "Posting, editing, or closing requirements",
    icon: ClipboardPlus,
  },
  {
    id: "Problem with Finding Workers / Jobs",
    label: "Problem with Finding Workers / Jobs",
    hint: "Searching workers, job posts, or applications",
    icon: Users,
  },
  {
    id: "Dealer Requirements Issues",
    label: "Dealer Requirements Issues",
    hint: "Crop demand listings or purchase inquiries",
    icon: Store,
  },
  {
    id: "Incorrect or Missing Information",
    label: "Incorrect or Missing Information",
    hint: "Wrong location, contact, or listing data",
    icon: AlertCircle,
  },
  {
    id: "Website Not Working / Technical Issues",
    label: "Website Not Working / Technical Issues",
    hint: "Page errors, slow loading, or broken buttons",
    icon: Wrench,
  },
  {
    id: "Account or Security Issues",
    label: "Account or Security Issues",
    hint: "Unauthorized access, spam, or privacy concerns",
    icon: ShieldAlert,
  },
  {
    id: "Other",
    label: "Other",
    hint: "Describe any other issue you are facing",
    icon: HelpCircle,
  },
];

const StatusIcon = ({ status }) => {
  switch (status) {
    case "Resolved":
      return <CheckCircle2 className="w-3.5 h-3.5" />;
    case "Under Review":
    case "In Progress":
      return <Activity className="w-3.5 h-3.5" />;
    case "Rejected":
      return <XCircle className="w-3.5 h-3.5" />;
    default:
      return <Clock className="w-3.5 h-3.5" />;
  }
};

const HelpSupportPage = () => {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const [myComplaints, setMyComplaints] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  const fetchMyComplaints = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await complaintService.getMyComplaints();
      if (res.success) {
        setMyComplaints(res.data?.complaints || []);
      }
    } catch (err) {
      toast.error(err.message || "Failed to load your complaints.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchMyComplaints();
  }, [fetchMyComplaints]);

  const isOther = selectedCategory === "Other";

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setFormError("");
    setSubmittedTicket(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!selectedCategory) {
      setFormError("Please select a complaint category first.");
      return;
    }

    if (isOther && !description.trim()) {
      setFormError("Please explain the problem you are facing before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await complaintService.createComplaint({
        category: selectedCategory,
        subject: selectedCategory,
        description: description.trim(),
      });
      if (res.success) {
        const created = res.data?.complaint;
        toast.success(
          "Your complaint has been submitted successfully. Our support team will review it."
        );
        setSubmittedTicket(created);
        setDescription("");
        setSelectedCategory("");
        await fetchMyComplaints();
      }
    } catch (err) {
      const msg = err.message || "Failed to submit complaint.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 text-white">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden backdrop-blur-xl bg-gradient-to-r from-emerald-900/65 via-green-800/50 to-teal-900/60 border border-emerald-400/25 rounded-2xl p-6 sm:p-7 shadow-xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-primary-500/25 border border-primary-400/35 flex items-center justify-center shrink-0">
              <MessageCircleQuestion className="w-6 h-6 text-primary-300" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Help &amp; Support
              </h1>
              <p className="text-emerald-100/85 text-xs sm:text-sm font-medium mt-1">
                Select an issue below to raise a support complaint or track updates from our team.
              </p>
            </div>
          </div>

          <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/10 border border-white/15 self-start sm:self-auto">
            {myComplaints.length} {myComplaints.length === 1 ? "Ticket" : "Tickets"} Submitted
          </span>
        </div>
      </motion.div>

      {/* Success Confirmation Banner */}
      {submittedTicket && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-xl bg-emerald-500/15 border border-emerald-400/35 rounded-2xl p-5 flex items-start gap-3.5 shadow-lg"
        >
          <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm sm:text-base font-bold text-emerald-200">
              Your complaint has been submitted successfully. Our support team will review it.
            </p>
            <p className="text-xs text-white/80 mt-1">
              Complaint ID:{" "}
              <span className="font-mono font-bold text-white bg-black/35 px-2 py-0.5 rounded-lg border border-white/15">
                {submittedTicket.complaintId}
              </span>{" "}
              • Category: <span className="font-semibold">{submittedTicket.category}</span>
            </p>
          </div>
        </motion.div>
      )}

      {/* Step 1: Select Complaint Category */}
      <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-6 shadow-xl space-y-5">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            How can we help you?
          </h2>
          <p className="text-xs sm:text-sm text-white/60 mt-0.5">
            Choose the topic that best describes your issue.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`text-left p-4 rounded-2xl border transition-all duration-200 flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? "bg-primary-500/20 border-primary-400 shadow-lg shadow-primary-500/15 scale-[1.01]"
                    : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/25"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                    isSelected
                      ? "bg-primary-500 text-white border-primary-300"
                      : "bg-white/10 text-primary-300 border-white/15"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {cat.label}
                  </p>
                  <p className="text-[11px] text-white/55 mt-0.5 line-clamp-2">
                    {cat.hint}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Step 2: Complaint Submission Form */}
        <AnimatePresence mode="wait">
          {selectedCategory && (
            <motion.form
              key={selectedCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              onSubmit={handleSubmit}
              className="mt-4 pt-5 border-t border-white/15 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                <div className="text-xs">
                  <span className="text-white/55 font-medium block">Selected Complaint Category</span>
                  <span className="text-sm font-bold text-primary-300">{selectedCategory}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("");
                    setDescription("");
                    setFormError("");
                  }}
                  className="text-xs text-white/65 hover:text-white underline cursor-pointer"
                >
                  Change Category
                </button>
              </div>

              {/* Dynamic Description Box — mandatory when Other is selected */}
              <div>
                <label
                  htmlFor="complaint-description"
                  className="block text-xs sm:text-sm font-semibold text-white/90 mb-2"
                >
                  {isOther ? (
                    <>
                      Describe your issue <span className="text-red-400">*</span>
                    </>
                  ) : (
                    "Additional Details (Optional)"
                  )}
                </label>

                <textarea
                  id="complaint-description"
                  rows={isOther ? 4 : 3}
                  required={isOther}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder={
                    isOther
                      ? "Please explain the problem you are facing..."
                      : "Optional: Share any extra details to help us resolve your issue faster..."
                  }
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-3.5 text-sm text-white placeholder-white/45 focus:outline-none focus:ring-2 focus:ring-primary-400/40 focus:border-primary-400 resize-y"
                />

                {formError && (
                  <p className="text-xs font-semibold text-red-400 mt-2" role="alert">
                    {formError}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white text-sm font-bold shadow-lg shadow-primary-500/25 flex items-center gap-2 cursor-pointer disabled:opacity-50 transition"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>{submitting ? "Submitting..." : "Submit Complaint"}</span>
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Step 3: My Complaints Section */}
      <div className="backdrop-blur-xl bg-black/35 border border-white/15 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">My Complaints</h2>
            <p className="text-xs text-white/60">
              Track your submitted issues and view responses from KrishiDhara Support.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchMyComplaints}
            disabled={loadingList}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-primary-300 ${loadingList ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {loadingList ? (
          <div className="py-10 text-center text-xs text-white/60">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-primary-400" />
            Loading your complaints...
          </div>
        ) : myComplaints.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
            <p className="text-sm font-bold text-white/80">No complaints submitted yet</p>
            <p className="text-xs text-white/55 mt-1">
              Select a category above whenever you need help from our team.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {myComplaints.map((c) => {
              const badgeCls =
                COMPLAINT_STATUS_STYLES[c.status] || COMPLAINT_STATUS_STYLES.Submitted;
              const adminMsg = c.adminResponse || c.adminNote;

              return (
                <div
                  key={c._id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-primary-300 bg-primary-500/15 border border-primary-400/30 px-2.5 py-0.5 rounded-lg">
                          <Hash className="w-3 h-3" />
                          {c.complaintId}
                        </span>
                        <span className="text-xs text-white/55 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(c.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        {c.category}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${badgeCls}`}
                    >
                      <StatusIcon status={c.status} />
                      <span>{c.status}</span>
                    </span>
                  </div>

                  {c.description && (
                    <p className="text-xs sm:text-sm text-white/80 bg-black/25 border border-white/10 rounded-xl p-3 whitespace-pre-line">
                      {c.description}
                    </p>
                  )}

                  <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-start gap-2.5 text-xs">
                    <MessageSquare className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-primary-300 block">
                        Admin Response
                      </span>
                      {adminMsg ? (
                        <p className="text-white/90 mt-0.5 whitespace-pre-line leading-relaxed">
                          {adminMsg}
                        </p>
                      ) : (
                        <p className="text-white/45 italic mt-0.5">
                          Awaiting review from our support team.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpSupportPage;
