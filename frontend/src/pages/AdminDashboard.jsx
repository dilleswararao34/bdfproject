import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Users, Home as HomeIcon, Download, Menu, X, ArrowRight,
  Search, Clock, Trash2, ShieldCheck,
} from 'lucide-react';
import { apiRequest, downloadCSV, shortId, formatDate } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ThemeToggle from '../components/ThemeToggle';
import StatusBadge from '../components/StatusBadge';
import AnimatedNumber from '../components/AnimatedNumber';
import RadialProgress from '../components/RadialProgress';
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

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [view, setView] = useState('complaints');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [complaints, setComplaints] = useState([]);
  const [allComplaints, setAllComplaints] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentTotal, setStudentTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [cSearch, setCSearch] = useState('');
  const [cSort, setCSort] = useState('newest');
  const [sSearch, setSSearch] = useState('');

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketStatus, setTicketStatus] = useState('Pending');
  const [editingStudent, setEditingStudent] = useState(null);
  const [stuForm, setStuForm] = useState({ name: '', roll: '', email: '' });
  const [confirmState, setConfirmState] = useState(null);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (deptFilter) params.set('department', deptFilter);
      if (cSearch.trim()) params.set('search', cSearch.trim());
      if (cSort) params.set('sort', cSort);

      const hasFilter = Boolean(statusFilter || deptFilter || cSearch.trim());
      const [filteredRes, allRes, stuRes] = await Promise.all([
        apiRequest(`/api/complaints?${params.toString()}`),
        hasFilter ? apiRequest('/api/complaints') : Promise.resolve(null),
        apiRequest('/api/students'),
      ]);

      const list = filteredRes.complaints || [];
      setComplaints(list);
      setAllComplaints((allRes && allRes.complaints) || list);
      setStudentTotal((stuRes.students || []).length);
    } catch (err) {
      toast(err.message || 'Failed to load complaints', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, deptFilter, cSearch, cSort, toast]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const url = sSearch.trim() ? `/api/students?search=${encodeURIComponent(sSearch.trim())}` : '/api/students';
      const data = await apiRequest(url);
      const list = data.students || [];
      setStudents(list);
      if (!sSearch.trim()) setStudentTotal(list.length);
    } catch (err) {
      toast(err.message || 'Failed to load students', 'error');
    } finally {
      setLoading(false);
    }
  }, [sSearch, toast]);

  useEffect(() => {
    if (view === 'complaints') {
      const t = setTimeout(fetchComplaints, cSearch ? 240 : 0);
      return () => clearTimeout(t);
    }
  }, [view, fetchComplaints, cSearch]);

  useEffect(() => {
    if (view === 'students') {
      const t = setTimeout(fetchStudents, sSearch ? 240 : 0);
      return () => clearTimeout(t);
    }
  }, [view, fetchStudents, sSearch]);

  const stats = useMemo(() => {
    const statusCounts = { Pending: 0, 'In Progress': 0, Resolved: 0 };
    const deptCounts = {};
    allComplaints.forEach((c) => {
      if (statusCounts[c.status] !== undefined) statusCounts[c.status]++;
      deptCounts[c.department] = (deptCounts[c.department] || 0) + 1;
    });
    const total = allComplaints.length;
    const resolved = statusCounts.Resolved;
    const active = total - resolved;
    return {
      total,
      active,
      resolved,
      pct: total ? Math.round((resolved / total) * 100) : 0,
      statusCounts,
      deptCounts,
    };
  }, [allComplaints]);

  const hasFilters = Boolean(statusFilter || deptFilter || cSearch.trim());
  const clearFilters = () => {
    setStatusFilter('');
    setDeptFilter('');
    setCSearch('');
    setCSort('newest');
  };

  const openTicket = (c) => {
    setSelectedTicket(c);
    setTicketStatus(c.status);
  };

  const saveStatus = async () => {
    if (!selectedTicket) return;
    try {
      await apiRequest(`/api/complaints/${selectedTicket._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: ticketStatus }),
      });
      toast(`Status updated to ${ticketStatus}`, 'success');
      setSelectedTicket(null);
      fetchComplaints();
    } catch (err) {
      toast(err.message || 'Update failed', 'error');
    }
  };

  const openStudent = (s) => {
    setEditingStudent(s);
    setStuForm({ name: s.name, roll: s.roll || '', email: s.email });
  };

  const saveStudent = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    try {
      await apiRequest(`/api/students/${editingStudent._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: stuForm.name.trim(),
          roll: stuForm.roll.trim().toUpperCase(),
          email: stuForm.email.trim(),
        }),
      });
      toast('Student updated', 'success');
      setEditingStudent(null);
      fetchStudents();
    } catch (err) {
      toast(err.message || 'Update failed', 'error');
    }
  };

  const handleConfirm = async () => {
    if (!confirmState) return;
    try {
      if (confirmState.type === 'complaint') {
        await apiRequest(`/api/complaints/${confirmState.id}`, { method: 'DELETE' });
        setSelectedTicket(null);
        toast('Complaint deleted', 'success');
        fetchComplaints();
      } else {
        await apiRequest(`/api/students/${confirmState.id}`, { method: 'DELETE' });
        setEditingStudent(null);
        toast('Student removed', 'success');
        fetchStudents();
        fetchComplaints();
      }
    } catch (err) {
      toast(err.message || 'Delete failed', 'error');
    } finally {
      setConfirmState(null);
    }
  };

  const handleExport = async () => {
    try {
      await downloadCSV();
      toast('CSV report exported', 'success');
    } catch (err) {
      toast(err.message || 'Export failed', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  const activeDeptCount = Object.keys(stats.deptCounts).length;
  const bannerAccent = stats.pct === 100 && stats.total > 0 ? 'emerald' : 'amber';

  return (
    <div className="min-h-dvh flex">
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
              <span className="font-semibold text-sm tracking-tight">Admin Console</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden p-1 opacity-60 hover:opacity-100 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="px-2.5 mb-2 font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            Management
          </p>
          <nav className="space-y-0.5 text-[13px] font-medium">
            <button
              onClick={() => { setView('complaints'); setSidebarOpen(false); }}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-colors"
              style={{
                background: view === 'complaints' ? 'var(--bg-subtle)' : 'transparent',
                color: view === 'complaints' ? 'var(--text)' : 'var(--text-secondary)',
              }}
            >
              <span className="flex items-center gap-2.5">
                <FileText className="w-4 h-4" strokeWidth={1.8} />
                Complaints
              </span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded surface-subtle">{stats.active}</span>
            </button>
            <button
              onClick={() => { setView('students'); setSidebarOpen(false); }}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-colors"
              style={{
                background: view === 'students' ? 'var(--bg-subtle)' : 'transparent',
                color: view === 'students' ? 'var(--text)' : 'var(--text-secondary)',
              }}
            >
              <span className="flex items-center gap-2.5">
                <Users className="w-4 h-4" strokeWidth={1.8} />
                Students
              </span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded surface-subtle">{studentTotal}</span>
            </button>
            <Link to="/" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ color: 'var(--text-secondary)' }}>
              <HomeIcon className="w-4 h-4" strokeWidth={1.8} />
              <span>Portal Home</span>
            </Link>
          </nav>
        </div>

        <div className="pt-4 space-y-3" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0" style={{ background: 'rgba(217,119,6,0.14)', color: '#d97706' }}>
              A
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold truncate">{user?.name || 'Administrator'}</p>
              <p className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>ROLE: ADMIN</p>
            </div>
          </div>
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
              <span className="hidden sm:inline" style={{ color: 'var(--text-muted)' }}>Admin</span>
              <span className="hidden sm:inline" style={{ color: 'var(--border-strong)' }}>/</span>
              <span className="font-semibold capitalize truncate">{view}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="md:hidden"><ThemeToggle /></div>
            <button onClick={handleExport} className="btn-outline py-2 px-3.5 text-xs cursor-pointer">
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* Operations Hero Banner with Live 3D Emblem */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="surface rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden relative"
          >
            <div
              className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full blur-3xl opacity-25"
              style={{ background: bannerAccent === 'emerald' ? '#10b981' : '#f59e0b' }}
            />
            <div className="relative z-10 space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-medium surface-subtle" style={{ color: 'var(--text-secondary)' }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: bannerAccent === 'emerald' ? '#10b981' : '#f59e0b' }} />
                RBAC ADMIN &middot; OPERATIONS
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                Campus{' '}
                <span className="font-serif-accent text-[1.12em]" style={{ color: bannerAccent === 'emerald' ? '#10b981' : '#d97706' }}>
                  command center.
                </span>
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {stats.active} open ticket{stats.active === 1 ? '' : 's'} across {activeDeptCount || 0} department{activeDeptCount === 1 ? '' : 's'} &middot; {studentTotal} registered student{studentTotal === 1 ? '' : 's'}.
              </p>
            </div>

            <div
              className="hidden sm:flex w-14 h-14 rounded-2xl items-center justify-center shrink-0 relative z-10"
              style={{
                background: bannerAccent === 'emerald' ? 'rgba(16,185,129,0.12)' : 'rgba(217,119,6,0.12)',
                color: bannerAccent === 'emerald' ? '#10b981' : '#d97706',
              }}
            >
              <ShieldCheck className="w-7 h-7" strokeWidth={1.7} />
            </div>
          </motion.section>

          {/* 4 Individual KPI Cards (with Radial Resolution Ring) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }} whileHover={{ y: -2 }} className="surface rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Total Tickets</span>
                <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  <FileText className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight"><AnimatedNumber value={stats.total} /></p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} whileHover={{ y: -2 }} className="surface rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Open Queue</span>
                <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(217,119,6,0.12)', color: '#d97706' }}>
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-amber-500"><AnimatedNumber value={stats.active} /></p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} whileHover={{ y: -2 }} className="surface rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Students</span>
                <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.12)', color: '#6366f1' }}>
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight"><AnimatedNumber value={studentTotal} /></p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} whileHover={{ y: -2 }} className="surface rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] sm:text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Resolved Rate</p>
                <p className="text-2xl sm:text-3xl font-semibold tracking-tight mt-2 text-emerald-500">
                  <AnimatedNumber value={stats.pct} suffix="%" />
                </p>
              </div>
              <RadialProgress percent={stats.pct} size={56} stroke={5} color="#10b981" />
            </motion.div>
          </div>

          {view === 'complaints' ? (
            <>
              {/* Interactive Analytics Row */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4"
              >
                <StatusDonut counts={stats.statusCounts} activeStatus={statusFilter} onSelectStatus={setStatusFilter} />
                <DepartmentBars counts={stats.deptCounts} activeDept={deptFilter} onSelectDept={setDeptFilter} />
              </motion.div>

              <motion.section
                key="complaints"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="surface rounded-2xl overflow-hidden"
              >
                <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3" style={{ borderBottom: '1px solid var(--border)' }}>
                  <SegmentedTabs options={STATUS_TABS} value={statusFilter} onChange={setStatusFilter} layoutId="admin-status" />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full lg:w-auto">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
                      <input id="adm-search" name="search" type="text" value={cSearch} onChange={(e) => setCSearch(e.target.value)} placeholder="Search tickets..." className="field-input py-1.5 pl-8 pr-7 text-xs lg:w-44" />
                      {cSearch && (
                        <button type="button" onClick={() => setCSearch('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-55 hover:opacity-100 cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <select id="adm-dept" name="department" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="field-input py-1.5 text-xs">
                      <option value="">All Departments</option>
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select id="adm-sort" name="sort" value={cSort} onChange={(e) => setCSort(e.target.value)} className="field-input py-1.5 text-xs">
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
                  <div className="py-12 px-6 text-center">
                    <p className="text-sm font-medium">No matching complaints found</p>
                    {hasFilters && (
                      <button type="button" onClick={clearFilters} className="btn-outline mt-3 py-1.5 px-4 text-xs cursor-pointer">
                        Reset filters
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                            <th className="py-3 pl-5 pr-3">ID</th>
                            <th className="py-3 px-3">Title</th>
                            <th className="py-3 px-3">Student</th>
                            <th className="py-3 px-3">Department</th>
                            <th className="py-3 px-3">Status</th>
                            <th className="py-3 pl-3 pr-5 text-right">Action</th>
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
                              <td className="py-3.5 px-3 text-xs">
                                <span>{c.student?.name || 'Deleted'}</span>
                                {c.student?.roll && <span className="font-mono ml-1.5" style={{ color: 'var(--text-muted)' }}>{c.student.roll}</span>}
                              </td>
                              <td className="py-3.5 px-3">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs surface-subtle" style={{ color: 'var(--text-secondary)' }}>
                                  <DeptIcon department={c.department} className="w-3 h-3" />
                                  {c.department}
                                </span>
                              </td>
                              <td className="py-3.5 px-3"><StatusBadge status={c.status} /></td>
                              <td className="py-3.5 pl-3 pr-5 text-right">
                                <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                  Manage <ArrowRight className="w-3 h-3" />
                                </span>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="md:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
                      {complaints.map((c) => (
                        <div key={c._id} onClick={() => openTicket(c)} className="p-4 space-y-2 cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>{shortId(c._id)}</span>
                              <h4 className="text-sm font-medium mt-0.5">{c.title}</h4>
                              <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                                {c.student?.name || 'Deleted'} {c.student?.roll ? `· ${c.student.roll}` : ''}
                              </p>
                            </div>
                            <StatusBadge status={c.status} />
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                            <DeptIcon department={c.department} className="w-3 h-3" />
                            {c.department}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </motion.section>
            </>
          ) : (
            <motion.section
              key="students"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="surface rounded-2xl overflow-hidden"
            >
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderBottom: '1px solid var(--border)' }}>
                <div>
                  <h2 className="text-sm font-semibold">Registered Students</h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Click any row to edit details or delete the account.</p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
                  <input id="stu-admin-search" name="studentSearch" type="text" value={sSearch} onChange={(e) => setSSearch(e.target.value)} placeholder="Search name, roll, or email..." className="field-input py-1.5 pl-8 text-xs w-full" />
                </div>
              </div>

              {loading ? (
                <div className="p-6"><div className="h-11 rounded-lg animate-pulse" style={{ background: 'var(--bg-subtle)' }} /></div>
              ) : students.length === 0 ? (
                <div className="py-12 px-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>No students found.</div>
              ) : (
                <>
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                          <th className="py-3 pl-5 pr-3">Roll No</th>
                          <th className="py-3 px-3">Name</th>
                          <th className="py-3 px-3">Email</th>
                          <th className="py-3 px-3">Joined</th>
                          <th className="py-3 pl-3 pr-5 text-right" />
                        </tr>
                      </thead>
                      <tbody className="text-[13px]">
                        {students.map((s) => (
                          <tr
                            key={s._id}
                            onClick={() => openStudent(s)}
                            className="cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                            style={{ borderBottom: '1px solid var(--border)' }}
                          >
                            <td className="py-3.5 pl-5 pr-3 font-mono text-xs font-medium">{s.roll || '—'}</td>
                            <td className="py-3.5 px-3 font-medium">{s.name}</td>
                            <td className="py-3.5 px-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{s.email}</td>
                            <td className="py-3.5 px-3 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(s.createdAt)}</td>
                            <td className="py-3.5 pl-3 pr-5 text-right">
                              <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                Edit <ArrowRight className="w-3 h-3" />
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="md:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
                    {students.map((s) => (
                      <div key={s._id} onClick={() => openStudent(s)} className="p-4 space-y-1.5 cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-medium">{s.name}</h4>
                          <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>{s.roll || '—'}</span>
                        </div>
                        <p className="text-xs break-all" style={{ color: 'var(--text-secondary)' }}>{s.email}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </motion.section>
          )}
        </main>
      </div>

      {/* Ticket Inspector Drawer */}
      <SlideDrawer open={Boolean(selectedTicket)} onClose={() => setSelectedTicket(null)} title={selectedTicket ? `Ticket ${shortId(selectedTicket._id)}` : ''}>
        {selectedTicket && (
          <div className="space-y-5">
            <div>
              <StatusBadge status={selectedTicket.status} />
              <h2 className="text-xl font-semibold tracking-tight mt-3">{selectedTicket.title}</h2>
              <p className="font-mono text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>{formatDate(selectedTicket.createdAt)}</p>
            </div>

            <StatusTimeline status={selectedTicket.status} />

            <div className="surface-subtle rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex justify-between"><span style={{ color: 'var(--text-muted)' }}>Student</span><span className="font-semibold">{selectedTicket.student?.name || 'Deleted'}</span></div>
              <div className="flex justify-between"><span style={{ color: 'var(--text-muted)' }}>Roll No</span><span className="font-mono font-semibold">{selectedTicket.student?.roll || '—'}</span></div>
              <div className="flex justify-between"><span style={{ color: 'var(--text-muted)' }}>Email</span><span className="truncate ml-4">{selectedTicket.student?.email || '—'}</span></div>
              <div className="flex justify-between items-center"><span style={{ color: 'var(--text-muted)' }}>Department</span><span className="font-semibold inline-flex items-center gap-1.5"><DeptIcon department={selectedTicket.department} className="w-3.5 h-3.5" />{selectedTicket.department}</span></div>
            </div>
            <div>
              <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Description</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>{selectedTicket.description}</p>
            </div>
            <div className="pt-5 space-y-3" style={{ borderTop: '1px solid var(--border)' }}>
              <label htmlFor="drawer-status" className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Update status</label>
              <select id="drawer-status" value={ticketStatus} onChange={(e) => setTicketStatus(e.target.value)} className="field-input">
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              <button onClick={saveStatus} className="btn-ink w-full py-2.5 cursor-pointer">Save status</button>
              <button
                onClick={() => setConfirmState({ type: 'complaint', id: selectedTicket._id, title: 'Delete complaint?', message: 'This ticket will be permanently removed.' })}
                className="w-full py-2.5 rounded-[0.65rem] text-xs font-medium text-red-500 border border-red-500/25 hover:bg-red-600 hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete ticket</span>
              </button>
            </div>
          </div>
        )}
      </SlideDrawer>

      {/* Edit Student Drawer */}
      <SlideDrawer open={Boolean(editingStudent)} onClose={() => setEditingStudent(null)} title="Edit Student">
        {editingStudent && (
          <form onSubmit={saveStudent} className="space-y-4">
            <div>
              <label htmlFor="edit-stu-name" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Full name</label>
              <input id="edit-stu-name" name="name" type="text" required value={stuForm.name} onChange={(e) => setStuForm({ ...stuForm, name: e.target.value })} className="field-input" />
            </div>
            <div>
              <label htmlFor="edit-stu-roll" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Roll number</label>
              <input id="edit-stu-roll" name="roll" type="text" required value={stuForm.roll} onChange={(e) => setStuForm({ ...stuForm, roll: e.target.value })} className="field-input font-mono uppercase" />
            </div>
            <div>
              <label htmlFor="edit-stu-email" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email</label>
              <input id="edit-stu-email" name="email" type="email" required value={stuForm.email} onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })} className="field-input" />
            </div>
            <button type="submit" className="btn-ink w-full py-2.5 mt-2 cursor-pointer">Save student</button>
            <button
              type="button"
              onClick={() => setConfirmState({ type: 'student', id: editingStudent._id, title: `Delete ${editingStudent.name}?`, message: 'This removes the student account and all complaints linked to them.' })}
              className="w-full py-2.5 rounded-[0.65rem] text-xs font-medium text-red-500 border border-red-500/25 hover:bg-red-600 hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete student &amp; tickets</span>
            </button>
          </form>
        )}
      </SlideDrawer>

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
