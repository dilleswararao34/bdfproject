import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Loader2, UserPlus, CheckCircle2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({ name: '', roll: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => {
    const v = form.password;
    if (!v) return { score: 0, label: '', color: '' };
    let score = 0;
    if (v.length >= 6) score++;
    if (v.length >= 9) score++;
    if (/[A-Z]/.test(v) && /[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    const s = Math.max(1, score);
    const meta = [
      null,
      { label: 'WEAK', color: '#ef4444' },
      { label: 'FAIR', color: '#f59e0b' },
      { label: 'GOOD', color: '#3b82f6' },
      { label: 'STRONG', color: '#10b981' },
    ][s];
    return { score: s, ...meta };
  }, [form.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await register({
        name: form.name.trim(),
        roll: form.roll.trim().toUpperCase(),
        email: form.email.trim(),
        password: form.password,
      });
      toast(res.message || 'Account created!', 'success');
      navigate('/login');
    } catch (err) {
      toast(err.message || 'Registration failed', 'error');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex">
      {/* Left 3D Panel */}
      <aside
        className="hidden lg:flex lg:w-[46%] flex-col justify-between p-10 xl:p-12 text-white relative overflow-hidden"
        style={{ background: '#090b10', borderRight: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white text-zinc-950 flex items-center justify-center font-mono text-xs font-semibold">CP</div>
            <span className="font-semibold text-[15px]">CampusPulse</span>
          </Link>
          <span className="font-mono text-[11px] text-zinc-500">REGISTRATION</span>
        </div>

        <div className="relative z-10 max-w-md my-auto space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/25 text-blue-400 flex items-center justify-center">
            <UserPlus className="w-6 h-6" strokeWidth={1.8} />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight leading-[1.08]">
            A direct line to{' '}
            <span className="font-serif-accent text-[1.12em] text-blue-300">campus operations.</span>
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Create your student account once using your college roll number and email to raise and track grievances directly.
          </p>
          <div className="space-y-3 pt-2 text-sm text-zinc-300">
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /><span>Unique student verification with Roll No</span></div>
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /><span>Passwords secured with bcrypt hashing</span></div>
            <div className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /><span>Private dashboard for your own tickets</span></div>
          </div>
        </div>

        <div className="relative z-10 pt-4 font-mono text-[11px] text-zinc-500" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          ROLE: STUDENT &middot; PASSWORDS HASHED WITH BCRYPT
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
            className="w-full max-w-[400px]"
          >
            <div className="mb-7">
              <h2 className="text-2xl font-semibold tracking-tight">Create student account</h2>
              <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                Register with your official college details.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Full name</label>
                  <input
                    id="reg-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Rahul Sharma"
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="reg-roll" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Roll number</label>
                  <input
                    id="reg-roll"
                    name="roll"
                    type="text"
                    required
                    value={form.roll}
                    onChange={(e) => setForm({ ...form, roll: e.target.value })}
                    placeholder="25CS101"
                    className="field-input font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email address</label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="student@college.com"
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Password</label>
                <div className="relative">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Minimum 6 characters"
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

                <div className="grid grid-cols-4 gap-1.5 mt-2.5">
                  {[1, 2, 3, 4].map((idx) => (
                    <div
                      key={idx}
                      className="h-1 rounded-full transition-colors duration-300"
                      style={{
                        background: idx <= strength.score ? strength.color : 'var(--border-strong)',
                      }}
                    />
                  ))}
                </div>
                {strength.label && (
                  <p className="font-mono text-[10px] mt-1.5" style={{ color: strength.color }}>
                    {strength.label}
                  </p>
                )}
              </div>

              <motion.button whileTap={{ scale: 0.985 }} type="submit" disabled={submitting} className="btn-ink w-full py-2.5 mt-1 cursor-pointer">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'Creating account...' : 'Create account'}</span>
              </motion.button>
            </form>

            <div className="mt-7 pt-6 text-center text-xs" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              Already registered?{' '}
              <Link to="/login" className="font-semibold underline underline-offset-4 ml-1" style={{ color: 'var(--text)' }}>
                Sign in
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
