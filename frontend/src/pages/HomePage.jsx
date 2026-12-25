import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Menu, X, Home, BookOpen, Wifi, Monitor, Bus } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const DEPARTMENTS = [
  { name: 'Hostel', desc: 'Water, power & room maintenance', icon: Home },
  { name: 'Library', desc: 'Books, seating & lighting', icon: BookOpen },
  { name: 'WiFi', desc: 'Speed & network outages', icon: Wifi },
  { name: 'Classroom', desc: 'Projectors, fans & seating', icon: Monitor },
  { name: 'Transport', desc: 'Bus routes & timings', icon: Bus },
];

const lineVariants = {
  hidden: { y: '110%', opacity: 0 },
  visible: (i) => ({
    y: '0%',
    opacity: 1,
    transition: { duration: 0.7, delay: 0.05 + i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: (d = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: d, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh flex flex-col dot-surface relative">
      {/* Subtle Top Ambient Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 40% at 50% -8%, var(--accent-soft), transparent 70%)',
        }}
      />

      {/* Minimal Header */}
      <header
        className="sticky top-0 z-40 px-5 sm:px-8 lg:px-12 py-3.5"
        style={{
          borderBottom: '1px solid var(--border)',
          background: 'color-mix(in srgb, var(--bg) 84%, transparent)',
          backdropFilter: 'blur(14px)',
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-semibold"
              style={{ background: 'var(--ink-bg)', color: 'var(--ink-text)' }}
            >
              CP
            </div>
            <span className="font-semibold text-[15px] tracking-tight">CampusPulse</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link to="/login" className="hidden sm:inline-flex btn-outline py-2 px-3.5 text-xs">
              Student Login
            </Link>
            <Link to="/admin-login" className="hidden sm:inline-flex btn-ink py-2 px-3.5 text-xs">
              Admin Portal
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation"
              className="sm:hidden w-9 h-9 rounded-[0.65rem] surface flex items-center justify-center cursor-pointer"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden sm:hidden max-w-6xl mx-auto"
            >
              <div className="pt-3 mt-3 grid grid-cols-1 gap-2" style={{ borderTop: '1px solid var(--border)' }}>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-outline w-full py-2.5 text-sm">
                  Student Login
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-outline w-full py-2.5 text-sm">
                  Create Account
                </Link>
                <Link to="/admin-login" onClick={() => setMenuOpen(false)} className="btn-ink w-full py-2.5 text-sm">
                  Admin Portal
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Clean Single-Viewport Centered Split Hero */}
      <main className="relative z-10 flex-1 flex items-center px-5 sm:px-8 lg:px-12 py-10 lg:py-0">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium mb-5 surface"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
              College Complaint Portal
            </motion.div>

            <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.035em] mb-5">
              <span className="block overflow-hidden pb-0.5">
                <motion.span className="block" variants={lineVariants} initial="hidden" animate="visible" custom={0}>
                  College complaint
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-0.5">
                <motion.span className="block" variants={lineVariants} initial="hidden" animate="visible" custom={1}>
                  <span className="font-serif-accent text-[1.12em]" style={{ color: 'var(--accent)' }}>
                    resolution,
                  </span>{' '}
                  simplified.
                </motion.span>
              </span>
            </h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.22}
              className="text-[15px] sm:text-base max-w-md mx-auto lg:mx-0 leading-relaxed mb-8"
              style={{ color: 'var(--text-secondary)' }}
            >
              Report campus facility issues and track every status update directly with administration.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.32}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3"
            >
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
                <Link to="/login" className="btn-ink w-full sm:w-auto px-7 py-3 text-sm">
                  <span>Student Login</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
                <Link to="/register" className="btn-outline w-full sm:w-auto px-7 py-3 text-sm">
                  Create Account
                </Link>
              </motion.div>
            </motion.div>
          </div>

          {/* Right Minimal Campus Departments List */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 w-full"
          >
            <div className="surface rounded-2xl overflow-hidden max-w-md mx-auto lg:ml-auto lg:mr-0">
              <div className="px-5 py-3.5" style={{ borderBottom: '1px solid var(--border)' }}>
                <h2 className="text-xs font-semibold uppercase tracking-wider font-mono" style={{ color: 'var(--text-muted)' }}>
                  Departments
                </h2>
              </div>

              <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {DEPARTMENTS.map(({ name, desc, icon: Icon }, i) => (
                  <motion.div
                    key={name}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.36, delay: 0.24 + i * 0.05 }}
                    className="px-5 py-3.5 flex items-center gap-3.5 hover:bg-black/[0.025] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.85} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-tight">{name}</p>
                      <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                        {desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Slim Single-Line Footer */}
      <footer className="relative z-10 px-5 sm:px-8 lg:px-12 py-4 text-center text-xs" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
        &copy; 2026 CampusPulse &mdash; College Complaint Management System
      </footer>
    </div>
  );
}
