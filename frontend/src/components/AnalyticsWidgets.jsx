import { motion } from 'framer-motion';
import { Home, BookOpen, Wifi, Monitor, Bus, Check, Clock, Loader } from 'lucide-react';

export const DEPARTMENTS = ['Hostel', 'Library', 'WiFi', 'Classroom', 'Transport'];

export function DeptIcon({ department, className = 'w-3.5 h-3.5' }) {
  switch (department) {
    case 'Hostel': return <Home className={className} strokeWidth={1.8} />;
    case 'Library': return <BookOpen className={className} strokeWidth={1.8} />;
    case 'WiFi': return <Wifi className={className} strokeWidth={1.8} />;
    case 'Classroom': return <Monitor className={className} strokeWidth={1.8} />;
    case 'Transport': return <Bus className={className} strokeWidth={1.8} />;
    default: return <Home className={className} strokeWidth={1.8} />;
  }
}

export function StatusDonut({ counts, activeStatus, onSelectStatus }) {
  const total = counts.Pending + counts['In Progress'] + counts.Resolved;
  const r = 44;
  const circumference = 2 * Math.PI * r;

  const segments = [
    { key: 'Pending', label: 'Pending', value: counts.Pending, color: '#f59e0b' },
    { key: 'In Progress', label: 'In Progress', value: counts['In Progress'], color: '#3b82f6' },
    { key: 'Resolved', label: 'Resolved', value: counts.Resolved, color: '#10b981' },
  ];

  let offset = 0;

  return (
    <div className="surface rounded-2xl p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Status Breakdown</h3>
          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Click a status to filter</p>
        </div>
        {activeStatus && (
          <button
            type="button"
            onClick={() => onSelectStatus('')}
            className="text-[11px] font-medium underline underline-offset-2 cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 flex items-center gap-5">
        <div className="relative w-28 h-28 shrink-0">
          <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
            <circle cx="56" cy="56" r={r} fill="none" stroke="var(--bg-subtle)" strokeWidth="11" />
            {total > 0 &&
              segments.map((seg) => {
                if (seg.value === 0) return null;
                const length = (seg.value / total) * circumference;
                const currentOffset = offset;
                offset += length;
                const dimmed = activeStatus && activeStatus !== seg.key;
                return (
                  <motion.circle
                    key={seg.key}
                    cx="56"
                    cy="56"
                    r={r}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={activeStatus === seg.key ? 13 : 11}
                    strokeDasharray={`${Math.max(length - 2, 1)} ${circumference}`}
                    strokeDashoffset={-currentOffset}
                    strokeLinecap="round"
                    initial={{ strokeDasharray: `0 ${circumference}` }}
                    animate={{
                      strokeDasharray: `${Math.max(length - 2, 1)} ${circumference}`,
                      opacity: dimmed ? 0.3 : 1,
                    }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="cursor-pointer"
                    onClick={() => onSelectStatus(activeStatus === seg.key ? '' : seg.key)}
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-semibold tabular-nums leading-none">{total}</span>
            <span className="text-[10px] mt-1 font-mono uppercase" style={{ color: 'var(--text-muted)' }}>
              Total
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 min-w-0">
          {segments.map((seg) => {
            const pct = total ? Math.round((seg.value / total) * 100) : 0;
            const isSelected = activeStatus === seg.key;
            return (
              <button
                key={seg.key}
                type="button"
                onClick={() => onSelectStatus(isSelected ? '' : seg.key)}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left cursor-pointer transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                style={{
                  background: isSelected ? 'var(--bg-subtle)' : 'transparent',
                }}
              >
                <span className="flex items-center gap-2 text-xs font-medium truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: seg.color }} />
                  {seg.label}
                </span>
                <span className="font-mono text-xs shrink-0" style={{ color: 'var(--text-secondary)' }}>
                  {seg.value} <span style={{ color: 'var(--text-muted)' }}>({pct}%)</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DepartmentBars({ counts, activeDept, onSelectDept }) {
  const max = Math.max(1, ...DEPARTMENTS.map((d) => counts[d] || 0));

  return (
    <div className="surface rounded-2xl p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">By Department</h3>
          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Click a department to filter</p>
        </div>
        {activeDept && (
          <button
            type="button"
            onClick={() => onSelectDept('')}
            className="text-[11px] font-medium underline underline-offset-2 cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            Clear
          </button>
        )}
      </div>

      <div className="space-y-3">
        {DEPARTMENTS.map((dept) => {
          const val = counts[dept] || 0;
          const pct = (val / max) * 100;
          const isSelected = activeDept === dept;
          return (
            <button
              key={dept}
              type="button"
              onClick={() => onSelectDept(isSelected ? '' : dept)}
              className="w-full text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span
                  className="flex items-center gap-2 font-medium transition-colors"
                  style={{ color: isSelected ? 'var(--accent)' : 'var(--text-secondary)' }}
                >
                  <DeptIcon department={dept} className="w-3.5 h-3.5" />
                  {dept}
                </span>
                <span className="font-mono text-[11px]" style={{ color: val ? 'var(--text)' : 'var(--text-muted)' }}>
                  {val}
                </span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle)' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: val ? `${Math.max(pct, 8)}%` : '0%' }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full transition-opacity"
                  style={{
                    background: isSelected ? 'var(--accent)' : val ? 'var(--accent)' : 'transparent',
                    opacity: activeDept && !isSelected ? 0.28 : 1,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StatusTimeline({ status }) {
  const stepIndex = status === 'Resolved' ? 2 : status === 'In Progress' ? 1 : 0;
  const steps = [
    { label: 'Submitted', icon: Clock },
    { label: 'In Progress', icon: Loader },
    { label: 'Resolved', icon: Check },
  ];

  return (
    <div className="surface-subtle rounded-xl p-4">
      <p className="font-mono text-[10px] uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
        Resolution Timeline
      </p>
      <div className="relative flex items-center justify-between">
        <div className="absolute left-4 right-4 top-3.5 h-[2px]" style={{ background: 'var(--border-strong)' }} />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(stepIndex / 2) * 100}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-4 top-3.5 h-[2px] max-w-[calc(100%-2rem)]"
          style={{ background: stepIndex === 2 ? '#10b981' : 'var(--accent)' }}
        />

        {steps.map((s, idx) => {
          const done = idx <= stepIndex;
          const Icon = s.icon;
          const activeColor = stepIndex === 2 ? '#10b981' : idx === 0 && stepIndex === 0 ? '#f59e0b' : 'var(--accent)';
          return (
            <div key={s.label} className="relative z-10 flex flex-col items-center gap-1.5">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center border transition-colors"
                style={{
                  background: done ? activeColor : 'var(--bg-elevated)',
                  borderColor: done ? activeColor : 'var(--border-strong)',
                  color: done ? '#fff' : 'var(--text-muted)',
                }}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={2.2} />
              </div>
              <span className="text-[11px] font-medium" style={{ color: done ? 'var(--text)' : 'var(--text-muted)' }}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
