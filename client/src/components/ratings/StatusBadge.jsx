const STATUS_STYLES = {
  Pending: "bg-amber-500/20 text-amber-300 border-amber-400/35",
  Accepted: "bg-sky-500/20 text-sky-300 border-sky-400/35",
  "Completed Pending Confirmation": "bg-purple-500/20 text-purple-200 border-purple-400/35",
  Completed: "bg-emerald-500/20 text-emerald-300 border-emerald-400/35",
  Rejected: "bg-red-500/20 text-red-300 border-red-400/35",
  Cancelled: "bg-white/10 text-white/65 border-white/20",
};

const StatusBadge = ({ status }) => {
  const cls = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  return (
    <span className={`inline-flex items-center text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${cls}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
