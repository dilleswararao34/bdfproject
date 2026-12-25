import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={(e) => toggleTheme(e)}
      aria-label="Toggle light and dark theme"
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`w-9 h-9 rounded-[0.65rem] surface flex items-center justify-center relative overflow-hidden cursor-pointer shrink-0 hover:border-[var(--border-strong)] transition-colors ${className}`}
      style={{ color: 'var(--text-secondary)' }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon"
            initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.22 }}
            className="flex"
          >
            <Moon className="w-4 h-4" strokeWidth={1.9} />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={{ rotate: 60, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: -60, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.22 }}
            className="flex"
          >
            <Sun className="w-4 h-4" strokeWidth={1.9} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
