import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Briefcase,
  LayoutDashboard,
  Users,
  Clock,
  CheckCircle2,
  Award,
  XCircle,
  Search,
  Eye,
  FileText,
  Download,
  LogOut,
  Menu,
  X,
  Loader2,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import StudentDetailModal from '../components/StudentDetailModal';
import {
  INTERNSHIP_DOMAINS,
  APPLICATION_STATUSES,
} from '../constants/internship';
import {
  fetchAdminStats,
  fetchAdminApplications,
  fetchApplicationDetails,
  updateApplicationStatus,
  fetchApplicationResumeBlob,
  getErrorMessage,
} from '../services/api';

export default function AdminDashboardPage() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    byStatus: { Pending: 0, Shortlisted: 0, Selected: 0, Rejected: 0 },
  });
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [selectedApp, setSelectedApp] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const handleAuthFailure = useCallback(
    (err) => {
      if (err?.response?.status === 401) {
        logout();
        toast.error('Session expired. Please sign in again.');
        navigate('/admin/login', { replace: true });
        return true;
      }
      return false;
    },
    [logout, navigate]
  );

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, appsRes] = await Promise.all([
        fetchAdminStats(),
        fetchAdminApplications({
          search,
          domain: domainFilter,
          status: statusFilter,
        }),
      ]);
      setStats(statsRes.data);
      setApplications(appsRes.data);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        toast.error(getErrorMessage(err, 'Failed to load dashboard data.'));
      }
    } finally {
      setLoading(false);
    }
  }, [search, domainFilter, statusFilter, handleAuthFailure]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDashboardData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadDashboardData]);

  async function handleOpenDetails(id) {
    setModalLoading(true);
    setSelectedApp(null);
    try {
      const res = await fetchApplicationDetails(id);
      setSelectedApp(res.data);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        toast.error(getErrorMessage(err, 'Could not load student details.'));
      }
    } finally {
      setModalLoading(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    setUpdatingId(id);
    try {
      await updateApplicationStatus(id, newStatus);
      toast.success(`Status updated to ${newStatus}.`);
      if (selectedApp && selectedApp.id === id) {
        setSelectedApp((prev) => ({
          ...prev,
          status: newStatus,
          updated_at: new Date().toISOString(),
        }));
      }
      await loadDashboardData();
    } catch (err) {
      if (!handleAuthFailure(err)) {
        toast.error(getErrorMessage(err, 'Failed to update status.'));
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleViewResume(id) {
    try {
      const blob = await fetchApplicationResumeBlob(id, false);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        toast.error('Unable to open resume PDF.');
      }
    }
  }

  async function handleDownloadResume(id, applicationId) {
    try {
      const blob = await fetchApplicationResumeBlob(id, true);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${applicationId}-resume.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      if (!handleAuthFailure(err)) {
        toast.error('Unable to download resume PDF.');
      }
    }
  }

  function handleLogout() {
    logout();
    toast.success('Signed out.');
    navigate('/admin/login', { replace: true });
  }

  const statCards = [
    {
      label: 'Total Applications',
      value: stats.total || 0,
      icon: Users,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Pending',
      value: stats.byStatus?.Pending || 0,
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Shortlisted',
      value: stats.byStatus?.Shortlisted || 0,
      icon: CheckCircle2,
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Selected',
      value: stats.byStatus?.Selected || 0,
      icon: Award,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Rejected',
      value: stats.byStatus?.Rejected || 0,
      icon: XCircle,
      iconBg: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <Link to="/" className="flex items-center gap-2.5 text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Briefcase className="h-4 w-4" />
            </span>
            <span className="text-base font-bold">InternTrack</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-lg bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700"
          >
            <LayoutDashboard className="h-4 w-4" />
            Applications
          </button>
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ExternalLink className="h-4 w-4" />
            Public Portal
          </Link>
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3">
            <p className="text-xs font-medium text-slate-400">Signed in as</p>
            <p className="truncate text-sm font-semibold text-slate-800">
              {admin?.name || 'Admin'}
            </p>
            <p className="truncate text-xs text-slate-500">{admin?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
              Recruitment Dashboard
            </h1>
          </div>

          <button
            type="button"
            onClick={loadDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </header>

        <main className="flex-1 space-y-6 p-4 sm:p-6">
          {/* Stat Cards */}
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      {card.label}
                    </span>
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.iconBg}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Filters */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="grid gap-3 md:grid-cols-4">
              <div className="relative md:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by student name, email, or ID..."
                  className="block w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <select
                aria-label="Filter by domain"
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                <option value="">All Domains</option>
                {INTERNSHIP_DOMAINS.map((dom) => (
                  <option key={dom} value={dom}>
                    {dom}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                <option value="">All Statuses</option>
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Applications Table */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
              </div>
            ) : applications.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <FileText className="mx-auto h-10 w-10 text-slate-300" />
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  No applications found
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {search || domainFilter || statusFilter
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Submitted student applications will appear here.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3.5">Application ID</th>
                      <th className="px-4 py-3.5">Student</th>
                      <th className="px-4 py-3.5">Domain</th>
                      <th className="px-4 py-3.5">Academics</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Update Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {applications.map((app) => (
                      <tr
                        key={app.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-indigo-700">
                          {app.application_id}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-900">
                            {app.full_name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {app.email}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                          {app.domain}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          <div>
                            {app.degree} • {app.branch}
                          </div>
                          <div className="text-slate-500">
                            CGPA: {app.cgpa} | {app.graduation_year}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <select
                            aria-label={`Change status for ${app.full_name}`}
                            value={app.status}
                            disabled={updatingId === app.id}
                            onChange={(e) =>
                              handleStatusChange(app.id, e.target.value)
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:opacity-60"
                          >
                            {APPLICATION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenDetails(app.id)}
                              title="View Student Details"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handleViewResume(app.id)}
                              title="View PDF Resume"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                            >
                              <FileText className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadResume(app.id, app.application_id)
                              }
                              title="Download PDF Resume"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      <StudentDetailModal
        application={selectedApp}
        loading={modalLoading}
        updatingStatus={Boolean(selectedApp && updatingId === selectedApp.id)}
        onClose={() => {
          setSelectedApp(null);
          setModalLoading(false);
        }}
        onStatusChange={handleStatusChange}
        onViewResume={handleViewResume}
        onDownloadResume={handleDownloadResume}
      />
    </div>
  );
}
