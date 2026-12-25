import { AnimatePresence, motion } from 'framer-motion';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="fixed inset-0 z-[130] bg-black/50 backdrop-blur-[3px] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="surface rounded-2xl w-full max-w-sm p-6"
            style={{ borderColor: 'var(--border-strong)', boxShadow: 'var(--shadow-md)' }}
          >
            <h3 className="text-base font-semibold tracking-tight">{title}</h3>
            <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {message}
            </p>
            <div className="flex justify-end gap-2.5 mt-6">
              <button type="button" onClick={onCancel} className="btn-outline py-2 px-4 text-xs">
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="px-4 py-2 text-xs font-medium rounded-[0.65rem] bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
