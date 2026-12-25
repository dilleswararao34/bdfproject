import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid, Plus, User, Home as HomeIcon, Menu, X, ArrowRight,
  FileText, Clock, Activity, CheckCircle2, Search, Pencil, Trash2, GraduationCap,
} from 'lucide-react';
import { apiRequest, shortId, formatDate } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ThemeToggle from '../components/ThemeToggle';
import StatusBadge from '../components/StatusBadge';
import AnimatedNumber from '../components/AnimatedNumber';
import SegmentedTabs from '../components/SegmentedTabs';
import SlideDrawer from '../components/SlideDrawer';
import ConfirmModal from '../components/ConfirmModal';
import {
  DEPARTMENTS,
  DeptIcon,
  StatusDonut,
  DepartmentBars,
  StatusTimeline,
} from '../components/AnalyticsWidgets';

const STATUS_TABS = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'Pending' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Resolved', value: 'Resolved' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function StudentDashboard() {
  const { user, setUser, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [allComplaints, setAllComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState('');
  const [department, setDepartment] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  const [selected, setSelected] = useState(null);
  const [editingTicket, setEditingTicket] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', department: '', description: '' });

  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', roll: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      if (department) params.set('department', department);
      if (search.trim()) params.set('search', search.trim());
      if (sort) params.set('sort', sort);

      const hasFilter = Boolean(status || department || search.trim());
      const [filteredRes, allRes] = await Promise.all([
        apiRequest(`/api/complaints/my?${params.toString()}`),
        hasFilter ? apiRequest('/api/complaints/my') : Promise.resolve(null),
      ]);

      const list = filteredRes.complaints || [];
      setComplaints(list);
      setAllComplaints((allRes && allRes.complaints) || list);
    } catch (err) {
      toast(err.message || 'Failed to load complaints', 'error');
    } finally {
      setLoading(false);
    }
  }, [status, department, search, sort, toast]);

  useEffect(() => {
    const t = setTimeout(fetchComplaints, search ? 240 : 0);
    return () => clearTimeout(t);
  }, [fetchComplaints, search]);

  const stats = useMemo(() => {
    const statusCounts = { Pending: 0, 'In Progress': 0, Resolved: 0 };
    const deptCounts = {};
    allComplaints.forEach((c) => {
      if (statusCounts[c.status] !== undefined) statusCounts[c.status]++;
      deptCounts[c.department] = (deptCounts[c.department] || 0) + 1;
    });
    return {
      total: allComplaints.length,
      pending: statusCounts.Pending,
      inProgress: statusCounts['In Progress'],
      resolved: statusCounts.Resolved,
      statusCounts,
      deptCounts,
    };
  }, [allComplaints]);

  const hasFilters = Boolean(status || department || search.trim());
  const clearFilters = () => {
    setStatus('');
    setDepartment('');
    setSearch('');
    setSort('newest');
  };

  const openTicket = (c) => {
    setSelected(c);
    setEditingTicket(false);
    setEditForm({ title: c.title, department: c.department, description: c.description });
  };

  const saveEditTicket = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await apiRequest(`/api/complaints/${selected._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editForm.title.trim(),
          department: editForm.department,
          description: editForm.description.trim(),
        }),
      });
      setSelected(res.complaint);
      setEditingTicket(false);
      toast('Complaint updated', 'success');
      fetchComplaints();
    } catch (err) {
      toast(err.message || 'Update failed', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/complaints/${deleteTarget}`, { method: 'DELETE' });
      toast('Complaint deleted', 'success');
      setDeleteTarget(null);
      setSelected(null);
      fetchComplaints();
    } catch (err) {
      toast(err.message || 'Delete failed', 'error');
    }
  };

  const openProfile = () => {
    setSidebarOpen(false);
    setProfileForm({ name: user?.name || '', roll: user?.roll || '' });
    setProfileOpen(true);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/students/me', {
        method: 'PUT',
        body: JSON.stringify({
          name: profileForm.name.trim(),
          roll: profileForm.roll.trim().toUpperCase(),
        }),
      });
      setUser(res.student);
      setProfileOpen(false);
      toast('Profile updated', 'success');
    } catch (err) {
      toast(err.message || 'Update failed', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const firstName = (user?.name || 'Student').split(' ')[0];
  const bannerAccent = stats.pending > 0 ? 'amber' : stats.inProgress > 0 ? 'blue' : 'emerald';

  return (
    <div className="min-h-dvh flex">
      {/* Mobile Scrim */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[3px] md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 h-dvh w-60 shrink-0 flex flex-col justify-between p-4 transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'var(--bg-elevated)', borderRight: '1px solid var(--border)' }}
      >
        <div>
          <div className="flex items-center justify-between px-2 py-2 mb-6">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md flex items-center justify-center font-mono text-[11px] font-semibold" style={{ background: 'var(--ink-bg)', color: 'var(--ink-text)' }}>
                CP
              </div>
              <span className="font-semibold text-sm tracking-tight">CampusPulse</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden p-1 opacity-60 hover:opacity-100 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="px-2.5 mb-2 font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            Workspace
          </p>
          <nav className="space-y-0.5 text-[13px] font-medium">
            <Link to="/student" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg" style={{ background: 'var(--bg-subtle)', color: 'var(--text)' }}>
              <LayoutGrid className="w-4 h-4" strokeWidth={1.8} />
              <span>Overview</span>
            </Link>
            <Link to="/new-complaint" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ color: 'var(--text-secondary)' }}>
              <Plus className="w-4 h-4" strokeWidth={1.8} />
              <span>New Complaint</span>
            </Link>
            <button type="button" onClick={openProfile} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
              <User className="w-4 h-4" strokeWidth={1.8} />
              <span>My Profile</span>
            </button>
            <Link to="/" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ color: 'var(--text-secondary)' }}>
              <HomeIcon className="w-4 h-4" strokeWidth={1.8} />
              <span>Portal Home</span>
            </Link>
          </nav>
        </div>

        <div className="pt-4 space-y-3" style={{ borderTop: '1px solid var(--border)' }}>
          <button type="button" onClick={openProfile} className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              {(user?.name || 'S')[0].toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold truncate">{user?.name || 'Student'}</p>
              <p className="font-mono text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>{user?.roll || '—'}</p>
            </div>
          </button>
          <div className="flex items-center justify-between px-2">
            <button onClick={handleLogout} className="text-xs font-medium text-red-500 hover:underline cursor-pointer">
              Sign out
            </button>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 dot-surface">
        <header
          className="sticky top-0 z-20 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3"
          style={{
            borderBottom: '1px solid var(--border)',
            background: 'color-mix(in srgb, var(--bg) 86%, transparent)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden w-9 h-9 rounded-[0.65rem] surface flex items-center justify-center cursor-pointer">
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="hidden sm:inline" style={{ color: 'var(--text-muted)' }}>Student</span>
              <span className="hidden sm:inline" style={{ color: 'var(--border-strong)' }}>/</span>
              <span className="font-semibold truncate">Overview</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="md:hidden"><ThemeToggle /></div>
            <Link to="/new-complaint" className="btn-ink py-2 px-3.5 text-xs">
              <Plus className="w-3.5 h-3.5" />
              <span>New Complaint</span>
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* Hero Welcome Banner with Live 3D Mini Emblem */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="surface rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden relative"
          >
            <div
              className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full blur-3xl opacity-25"
              style={{ background: bannerAccent === 'amber' ? '#f59e0b' : bannerAccent === 'emerald' ? '#10b981' : '#3b82f6' }}
            />
            <div className="relative z-10 space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-medium surface-subtle" style={{ color: 'var(--text-secondary)' }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: bannerAccent === 'amber' ? '#f59e0b' : bannerAccent === 'emerald' ? '#10b981' : '#3b82f6' }} />
                {user?.roll || 'STUDENT'} &middot; LIVE PORTAL
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                {getGreeting()},{' '}
                <span className="font-serif-accent text-[1.12em]" style={{ color: 'var(--accent)' }}>
                  {firstName}
                </span>
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {stats.total === 0
                  ? 'You have not filed any complaints yet. Report a campus issue anytime.'
                  : stats.pending + stats.inProgress === 0
                  ? `All ${stats.resolved} of your submitted complaints have been resolved.`
                  : `You have ${stats.pending + stats.inProgress} active ticket${stats.pending + stats.inProgress === 1 ? '' : 's'} currently in review.`}
              </p>
            </div>

            <div
              className="hidden sm:flex w-14 h-14 rounded-2xl items-center justify-center shrink-0 relative z-10"
              style={{
                background: bannerAccent === 'amber' ? 'rgba(217,119,6,0.12)' : bannerAccent === 'emerald' ? 'rgba(16,185,129,0.12)' : 'var(--accent-soft)',
                color: bannerAccent === 'amber' ? '#d97706' : bannerAccent === 'emerald' ? '#10b981' : 'var(--accent)',
              }}
            >
              <GraduationCap className="w-7 h-7" strokeWidth={1.7} />
            </div>
          </motion.section>

          {/* 4 Individual Elevated KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {[
              { label: 'Total Filed', value: stats.total, icon: FileText, color: 'var(--accent)', bg: 'var(--accent-soft)' },
              { label: 'Pending Review', value: stats.pending, icon: Clock, color: '#d97706', bg: 'rgba(217,119,6,0.12)' },
              { label: 'In Progress', value: stats.inProgress, icon: Activity, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
              { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.05 * idx }}
                  whileHover={{ y: -2 }}
                  className="surface rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] sm:text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      {item.label}
                    </span>
                    <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: item.bg, color: item.color }}>
                      <Icon className="w-4 h-4" strokeWidth={1.9} />
                    </span>
                  </div>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: item.label === 'Total Filed' ? 'var(--text)' : item.color }}>
                    <AnimatedNumber value={item.value} />
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Interactive Analytics Row */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-4"
          >
            <StatusDonut counts={stats.statusCounts} activeStatus={status} onSelectStatus={setStatus} />
            <DepartmentBars counts={stats.deptCounts} activeDept={department} onSelectDept={setDepartment} />
          </motion.div>

          {/* Complaints Table Surface */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="surface rounded-2xl overflow-hidden"
          >
            <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <SegmentedTabs options={STATUS_TABS} value={status} onChange={setStatus} layoutId="stu-status" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full lg:w-auto">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
                  <input
                    id="stu-search"
                    name="search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search title..."
                    className="field-input py-1.5 pl-8 pr-7 text-xs lg:w-44"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-55 hover:opacity-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <select id="stu-dept" name="department" value={department} onChange={(e) => setDepartment(e.target.value)} className="field-input py-1.5 text-xs">
                  <option value="">All Departments</option>
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <select id="stu-sort" name="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="field-input py-1.5 text-xs">
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="p-6 space-y-3">
                <div className="h-11 rounded-lg animate-pulse" style={{ background: 'var(--bg-subtle)' }} />
                <div className="h-11 rounded-lg animate-pulse" style={{ background: 'var(--bg-subtle)' }} />
              </div>
            ) : complaints.length === 0 ? (
              <div className="py-14 px-6 text-center">
                <p className="text-sm font-medium">No complaints match your view</p>
                <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-muted)' }}>
                  {hasFilters ? 'Try clearing your active filters.' : 'Submit your first campus issue to get started.'}
                </p>
                <div className="flex justify-center gap-2.5">
                  {hasFilters && (
                    <button type="button" onClick={clearFilters} className="btn-outline py-2 px-4 text-xs cursor-pointer">
                      Reset filters
                    </button>
                  )}
                  <Link to="/new-complaint" className="btn-ink py-2 px-4 text-xs">+ New Complaint</Link>
                </div>
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                        <th className="py-3 pl-5 pr-3">ID</th>
                        <th className="py-3 px-3">Title</th>
                        <th className="py-3 px-3">Department</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">Filed</th>
                        <th className="py-3 pl-3 pr-5 text-right" />
                      </tr>
                    </thead>
                    <tbody className="text-[13px]">
                      {complaints.map((c, idx) => (
                        <motion.tr
                          key={c._id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
                          onClick={() => openTicket(c)}
                          className="cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                          style={{ borderBottom: '1px solid var(--border)' }}
                        >
                          <td className="py-3.5 pl-5 pr-3 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{shortId(c._id)}</td>
                          <td className="py-3.5 px-3 font-medium">{c.title}</td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs surface-subtle" style={{ color: 'var(--text-secondary)' }}>
                              <DeptIcon department={c.department} className="w-3 h-3" />
                              {c.department}
                            </span>
                          </td>
                          <td className="py-3.5 px-3"><StatusBadge status={c.status} /></td>
                          <td className="py-3.5 px-3 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(c.createdAt)}</td>
                          <td className="py-3.5 pl-3 pr-5 text-right">
                            <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                              View <ArrowRight className="w-3 h-3" />
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="md:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
                  {complaints.map((c) => (
                    <div key={c._id} onClick={() => openTicket(c)} className="p-4 space-y-2.5 cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>{shortId(c._id)}</span>
                          <h4 className="text-sm font-medium mt-0.5">{c.title}</h4>
                        </div>
                        <StatusBadge status={c.status} />
                      </div>
                      <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span className="inline-flex items-center gap-1.5">
                          <DeptIcon department={c.department} className="w-3 h-3" />
                          {c.department}
                        </span>
                        <span className="font-mono">{formatDate(c.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </main>
      </div>

      {/* Ticket Detail & Edit Drawer */}
      <SlideDrawer
        open={Boolean(selected)}
        onClose={() => { setSelected(null); setEditingTicket(false); }}
        title={selected ? `Ticket ${shortId(selected._id)}` : ''}
      >
        {selected && !editingTicket && (
          <div className="space-y-5">
            <div>
              <StatusBadge status={selected.status} />
              <h2 className="text-xl font-semibold tracking-tight mt-3">{selected.title}</h2>
              <p className="font-mono text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>Filed {formatDate(selected.createdAt)}</p>
            </div>

            <StatusTimeline status={selected.status} />

            <div className="surface-subtle rounded-xl p-4 grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="mb-1" style={{ color: 'var(--text-muted)' }}>Department</p>
                <p className="font-semibold inline-flex items-center gap-1.5">
                  <DeptIcon department={selected.department} className="w-3.5 h-3.5" />
                  {selected.department}
                </p>
              </div>
              <div>
                <p className="mb-1" style={{ color: 'var(--text-muted)' }}>Reference</p>
                <p className="font-mono font-semibold">{shortId(selected._id)}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Description</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{selected.description}</p>
            </div>

            <div className="pt-5 space-y-2.5" style={{ borderTop: '1px solid var(--border)' }}>
              {selected.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => setEditingTicket(true)}
                  className="btn-outline w-full py-2.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit complaint</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setDeleteTarget(selected._id)}
                className="w-full py-2.5 rounded-[0.65rem] text-xs font-medium text-red-500 border border-red-500/25 hover:bg-red-600 hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete complaint</span>
              </button>
            </div>
          </div>
        )}

        {selected && editingTicket && (
          <form onSubmit={saveEditTicket} className="space-y-4">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Only Pending complaints can be edited.</p>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Title</label>
              <input type="text" required value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="field-input" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Department</label>
              <select value={editForm.department} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} className="field-input">
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Description</label>
              <textarea rows={4} required maxLength={500} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="field-input resize-none" />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button type="button" onClick={() => setEditingTicket(false)} className="btn-outline flex-1 py-2.5 cursor-pointer">Cancel</button>
              <button type="submit" className="btn-ink flex-1 py-2.5 cursor-pointer">Save changes</button>
            </div>
          </form>
        )}
      </SlideDrawer>

      {/* Profile Drawer */}
      <SlideDrawer open={profileOpen} onClose={() => setProfileOpen(false)} title="My Profile">
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-base font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              {(user?.name || 'S')[0].toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Full name</label>
            <input type="text" required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="field-input" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Roll number</label>
            <input type="text" required value={profileForm.roll} onChange={(e) => setProfileForm({ ...profileForm, roll: e.target.value })} className="field-input font-mono uppercase" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email (read-only)</label>
            <input type="email" disabled value={user?.email || ''} className="field-input opacity-60 cursor-not-allowed" />
          </div>
          <button type="submit" className="btn-ink w-full py-2.5 mt-2 cursor-pointer">Save changes</button>
        </form>
      </SlideDrawer>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete complaint?"
        message="This complaint will be permanently removed from MongoDB."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
