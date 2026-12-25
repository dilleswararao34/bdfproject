import { motion } from 'framer-motion';

export default function SegmentedTabs({ options, value, onChange, layoutId = 'seg-pill' }) {
  return (
    <div className="inline-flex items-center p-1 rounded-[0.7rem] surface-subtle gap-0.5 overflow-x-auto max-w-full">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className="relative px-3.5 py-1.5 text-xs font-medium rounded-[0.5rem] whitespace-nowrap cursor-pointer transition-colors"
            style={{ color: active ? 'var(--text)' : 'var(--text-muted)' }}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                className="absolute inset-0 rounded-[0.5rem]"
                style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
