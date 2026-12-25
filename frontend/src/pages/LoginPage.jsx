import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Loader2, GraduationCap, CheckCircle2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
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
      await login(email.trim(), password, false);
      toast('Signed in successfully', 'success');
      navigate('/student');
    } catch (err) {
      toast(err.message || 'Invalid credentials', 'error');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex">
      {/* Left 3D Architectural Panel */}
      <aside
        className="hidden lg:flex lg:w-[46%] flex-col justify-between p-10 xl:p-12 text-white relative overflow-hidden"
        style={{ background: '#090b10', borderRight: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white text-zinc-950 flex items-center justify-center font-mono text-xs font-semibold">CP</div>
            <span className="font-semibold text-[15px]">CampusPulse</span>
          </Link>
          <span className="font-mono text-[11px] text-zinc-500">STUDENT</span>
        </div>

        <div className="relative z-10 max-w-md my-auto space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/25 text-blue-400 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" strokeWidth={1.8} />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight leading-[1.08]">
            Every issue logged,{' '}
            <span className="font-serif-accent text-[1.12em] text-blue-300">tracked cleanly.</span>
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Log in with your college email to submit facility complaints, monitor resolution progress, and manage your profile.
          </p>
          <div className="space-y-3 pt-2 text-sm text-zinc-300">
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /><span>Report issues across 5 campus departments</span></div>
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /><span>Track live status from Pending to Resolved</span></div>
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /><span>Edit or delete Pending complaints anytime</span></div>
          </div>
        </div>

        <div className="relative z-10 pt-4 font-mono text-[11px] text-zinc-500" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          JWT AUTHENTICATION &middot; BCRYPT HASHING &middot; MONGODB ATLAS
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
            <div className="mb-8">
              <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
              <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                Enter your student credentials to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Email address
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.com"
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
                <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
              </motion.button>
            </form>

            <div className="mt-7 pt-6 space-y-2 text-center text-xs" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              <p>
                New student?{' '}
                <Link to="/register" className="font-semibold underline underline-offset-4 ml-1" style={{ color: 'var(--text)' }}>
                  Create account
                </Link>
              </p>
              <p>
                Administrator?{' '}
                <Link to="/admin-login" className="font-medium underline underline-offset-4 ml-1" style={{ color: 'var(--accent)' }}>
                  Admin Portal
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
