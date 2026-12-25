import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Loader2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email.trim(), password, true);
      toast('Admin access verified', 'success');
      navigate('/admin');
    } catch (err) {
      toast(err.message || 'Invalid admin credentials', 'error');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex">
      {/* Left Amber 3D Panel */}
      <aside
        className="hidden lg:flex lg:w-[46%] flex-col justify-between p-10 xl:p-12 text-white relative overflow-hidden"
        style={{ background: '#090b10', borderRight: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white text-zinc-950 flex items-center justify-center font-mono text-xs font-semibold">CP</div>
            <span className="font-semibold text-[15px]">CampusPulse</span>
          </Link>
          <span className="font-mono text-[11px] text-amber-400">RESTRICTED</span>
        </div>

        <div className="relative z-10 max-w-md my-auto space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/25 text-amber-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" strokeWidth={1.8} />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight leading-[1.08]">
            Oversight &amp;{' '}
            <span className="font-serif-accent text-[1.12em] text-amber-300">accountability.</span>
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Authorized administrators can review all campus complaints, update ticket status, manage student records, and export CSV reports.
          </p>
          <div className="space-y-3 pt-2 text-sm text-zinc-300">
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /><span>Full complaint &amp; student management</span></div>
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /><span>Filter, search &amp; sort across all tickets</span></div>
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /><span>Streamed CSV report export</span></div>
          </div>
        </div>

        <div className="relative z-10 pt-4 font-mono text-[11px] text-zinc-500" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          ROLE: ADMIN &middot; RBAC PROTECTED ROUTES
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex-1 flex flex-col min-h-dvh dot-surface">
        <header className="px-5 sm:px-8 py-5 flex items-center justify-between">
          <Link to="/" className="btn-outline py-2 px-3 text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Link>
          <ThemeToggle />
        </header>

        <div className="flex-1 flex items-center justify-center px-5 sm:px-8 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[380px]"
          >
            <div
              className="inline-flex items-center px-2.5 py-1 rounded-md font-mono text-[10px] font-semibold tracking-wider mb-5"
              style={{
                background: 'rgba(217,119,6,0.1)',
                color: '#d97706',
                border: '1px solid rgba(217,119,6,0.22)',
              }}
            >
              ADMIN ACCESS ONLY
            </div>
            <div className="mb-7">
              <h2 className="text-2xl font-semibold tracking-tight">Administrator sign in</h2>
              <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                Verified directly against MongoDB admin records.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Admin email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@college.com"
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="field-input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    aria-label="Toggle password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 opacity-55 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <motion.button whileTap={{ scale: 0.985 }} type="submit" disabled={submitting} className="btn-ink w-full py-2.5 mt-2 cursor-pointer">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'Verifying...' : 'Enter Admin Console'}</span>
              </motion.button>
            </form>

            <div className="mt-7 pt-6 text-center text-xs" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              Not an administrator?{' '}
              <Link to="/login" className="font-semibold underline underline-offset-4 ml-1" style={{ color: 'var(--text)' }}>
                Student login
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
