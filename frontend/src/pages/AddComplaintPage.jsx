import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, BookOpen, Wifi, Monitor, Bus, Loader2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { apiRequest } from '../lib/api';
import { useToast } from '../context/ToastContext';

const DEPARTMENTS = [
  { name: 'Hostel', icon: Home },
  { name: 'Library', icon: BookOpen },
  { name: 'WiFi', icon: Wifi },
  { name: 'Classroom', icon: Monitor },
  { name: 'Transport', icon: Bus },
];

export default function AddComplaintPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!department) {
      toast('Please select a department', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/api/complaints', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          department,
          description: description.trim(),
        }),
      });
      toast('Complaint submitted', 'success');
      navigate('/student');
    } catch (err) {
      toast(err.message || 'Failed to submit complaint', 'error');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col dot-surface">
      <header
        className="sticky top-0 z-30 px-5 sm:px-8 py-4"
        style={{
          borderBottom: '1px solid var(--border)',
          background: 'color-mix(in srgb, var(--bg) 86%, transparent)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/student" className="hover:underline underline-offset-4" style={{ color: 'var(--text-muted)' }}>
              Dashboard
            </Link>
            <span style={{ color: 'var(--border-strong)' }}>/</span>
            <span className="font-medium">New Complaint</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/student" className="btn-outline py-2 px-3 text-xs">
              Cancel
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl surface rounded-2xl p-6 sm:p-9"
        >
          <div className="mb-7 pb-5" style={{ borderBottom: '1px solid var(--border)' }}>
            <p className="font-mono text-[11px] uppercase tracking-widest mb-1.5" style={{ color: 'var(--accent)' }}>
              Ticket Submission
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">File a new complaint</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Select a department and include clear location details for faster resolution.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Summary title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., WiFi outage in Block B second floor"
                className="field-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                Department
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {DEPARTMENTS.map(({ name, icon: Icon }) => {
                  const selected = department === name;
                  return (
                    <motion.button
                      key={name}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setDepartment(name)}
                      className="relative flex flex-col items-start gap-2 p-3.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors"
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border)',
                        background: selected ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                        color: selected ? 'var(--accent)' : 'var(--text-secondary)',
                      }}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.8} />
                      <span>{name}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Description
                </label>
                <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {description.length} / 500
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={500}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue, exact location, and when it started..."
                className="field-input resize-none"
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2.5">
              <Link to="/student" className="btn-outline w-full sm:w-auto px-5 py-2.5">
                Cancel
              </Link>
              <motion.button whileTap={{ scale: 0.985 }} type="submit" disabled={submitting} className="btn-ink w-full sm:w-auto px-6 py-2.5 cursor-pointer">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'Submitting...' : 'Submit complaint'}</span>
              </motion.button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
