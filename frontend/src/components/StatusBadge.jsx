export default function StatusBadge({ status }) {
  const s = status || 'Pending';
  if (s === 'Resolved') {
    return (
      <span className="status-pill status-resolved">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        {s}
      </span>
    );
  }
  if (s === 'In Progress') {
    return (
      <span className="status-pill status-progress">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
        {s}
      </span>
    );
  }
  return (
    <span className="status-pill status-pending">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
      {s}
    </span>
  );
}
