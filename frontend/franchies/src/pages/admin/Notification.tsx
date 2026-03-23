import { useState, useEffect } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Search,
  RefreshCw,
  Trash2,
  CheckCheck,
  Filter,
  ChevronLeft,
  ChevronRight,
  Plus,
  Edit2,
  Mail,
  BarChart3,
  FileText,
} from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import type {
  NotificationLog,
  NotificationTemplate,
  NotificationStats,
} from '../../features/notification/api/notificationApi';
import {
  getLogs,
  getStats,
  getTemplates,
  deleteTemplate,
} from '../../features/notification/api/notificationApi';

// ─── LocalStorage helpers ──────────────────────────────────────────────────
const ACTIVITY_STORAGE_KEY = 'user_activities';
const ACTIVITY_TTL_DAYS = 7;

function saveActivitiesToStorage(activities: any[]) {
  localStorage.setItem(
    ACTIVITY_STORAGE_KEY,
    JSON.stringify({ activities, timestamp: new Date().toISOString() })
  );
}

function getActivitiesFromStorage() {
  const data = localStorage.getItem(ACTIVITY_STORAGE_KEY);
  if (!data) return [];
  try {
    const parsed = JSON.parse(data);
    const daysDiff =
      (Date.now() - new Date(parsed.timestamp).getTime()) / (1000 * 60 * 60 * 24);
    if (daysDiff > ACTIVITY_TTL_DAYS) {
      localStorage.removeItem(ACTIVITY_STORAGE_KEY);
      return [];
    }
    return parsed.activities || [];
  } catch {
    return [];
  }
}

// ─── Config ────────────────────────────────────────────────────────────────
const TYPE_CONFIG: Record<string, any> = {
  ERROR:   { icon: XCircle,       badge: 'bg-red-100 text-red-700' },
  WARNING: { icon: AlertTriangle, badge: 'bg-yellow-100 text-yellow-700' },
  SUCCESS: { icon: CheckCircle,   badge: 'bg-green-100 text-green-700' },
  INFO:    { icon: Info,          badge: 'bg-blue-100 text-blue-700' },
};

const ACTIVITY_TYPE_CONFIG: Record<string, any> = {
  CREATE: { icon: Plus,   badge: 'bg-green-100 text-green-700' },
  EDIT:   { icon: Edit2,  badge: 'bg-blue-100 text-blue-700' },
  DELETE: { icon: Trash2, badge: 'bg-red-100 text-red-700' },
};

// ─── Sub-components ────────────────────────────────────────────────────────
function SummaryCard({ label, value, icon: Icon, colorClass }: any) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${colorClass}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

function TypeBadge({ type }: any) {
  const cfg = TYPE_CONFIG[type] ?? TYPE_CONFIG.INFO;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.badge}`}>
      <cfg.icon className="w-3 h-3" />
      {type}
    </span>
  );
}

function EmailStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    SENT:    'bg-green-100 text-green-700',
    FAILED:  'bg-red-100 text-red-700',
    PENDING: 'bg-yellow-100 text-yellow-700',
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────
export function Notification() {
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotification();
  const { user } = useAuth();

  // ── Error console state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<any>(null);

  // ── User activity state
  const [activitySearch, setActivitySearch] = useState('');
  const [userActivities, setUserActivities] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // ── Tab state
  const [activeTab, setActiveTab] = useState<'ERROR_CONSOLE' | 'USER_ACTIVITY' | 'EMAIL_SERVICE'>('ERROR_CONSOLE');

  // ── Email service state
  const [emailLogs, setEmailLogs] = useState<NotificationLog[]>([]);
  const [emailStats, setEmailStats] = useState<NotificationStats>({ total: 0, sent: 0, failed: 0 });
  const [emailTemplates, setEmailTemplates] = useState<NotificationTemplate[]>([]);
  const [emailSubTab, setEmailSubTab] = useState<'logs' | 'templates'>('logs');
  const [emailStatusFilter, setEmailStatusFilter] = useState('ALL');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailSearch, setEmailSearch] = useState('');

  const PAGE_SIZE = 10;

  // ── Fetch users
  useEffect(() => {
    const fetchAllUsers = async () => {
      setLoadingUsers(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const response = await fetch('/api/auth-service/admin/customers/all-profile', {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });
        if (!response.ok) return;
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) setAllUsers(result.data);
      } catch (err) {
        console.error('[Notification] Error fetching users:', err);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchAllUsers();
  }, []);

  // ── Load activities from localStorage
  useEffect(() => {
    const stored = getActivitiesFromStorage();
    setUserActivities(stored.map((a: any) => ({ ...a, loginTime: new Date(a.loginTime) })));
  }, []);

  // ── Track registration
  useEffect(() => {
    const userRegistered = localStorage.getItem('user_registered');
    if (userRegistered) {
      try {
        const registration = JSON.parse(userRegistered);
        const newActivity = {
          userId: 'pending',
          loginTime: new Date(registration.timestamp),
          userName: 'New User',
          activity: 'Registration',
        };
        setUserActivities((prev) => {
          const isDuplicate = prev.some(
            (a) =>
              a.activity === 'Registration' &&
              Math.abs(a.loginTime.getTime() - newActivity.loginTime.getTime()) < 1000
          );
          if (!isDuplicate) {
            const updated = [newActivity, ...prev];
            saveActivitiesToStorage(updated);
            return updated;
          }
          return prev;
        });
        localStorage.removeItem('user_registered');
      } catch {}
    }
  }, []);

  // ── Track login
  useEffect(() => {
    const userSession = localStorage.getItem('user_session');
    if (userSession) {
      try {
        const session = JSON.parse(userSession);
        const u = allUsers.find((u) => u.id === session.userId);
        const newActivity = {
          userId: session.userId,
          loginTime: new Date(session.loginTime),
          userName: u?.name || session.userName || 'Unknown',
          activity: 'Login',
        };
        setUserActivities((prev) => {
          const isDuplicate = prev.some(
            (a) =>
              a.userId === session.userId &&
              Math.abs(a.loginTime.getTime() - newActivity.loginTime.getTime()) < 1000
          );
          if (!isDuplicate) {
            const updated = [newActivity, ...prev];
            saveActivitiesToStorage(updated);
            return updated;
          }
          return prev;
        });
        localStorage.removeItem('user_session');
      } catch {}
    }
  }, [activeTab, allUsers]);

  // ── Fetch email data when tab switches
  useEffect(() => {
    if (activeTab !== 'EMAIL_SERVICE') return;
    const fetchEmailData = async () => {
      setEmailLoading(true);
      try {
        const [s, l, t] = await Promise.all([getStats(), getLogs(), getTemplates()]);
        setEmailStats(s ?? { total: 0, sent: 0, failed: 0 });
        setEmailLogs(l ?? []);
        setEmailTemplates(t ?? []);
      } catch (err) {
        console.error('[Email] Failed to fetch:', err);
      } finally {
        setEmailLoading(false);
      }
    };
    fetchEmailData();
  }, [activeTab]);

  // ── Error console logic
  const summary = {
    total: notifications.length,
    unread: notifications.filter((n) => n.status === 'unread').length,
    errors: notifications.filter((n) => n.type === 'ERROR').length,
  };
  const errorNotifications = notifications.filter((n) => n.type === 'ERROR');
  const paginated = errorNotifications.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(errorNotifications.length / PAGE_SIZE);

  const handleMarkRead = (id: string) => markAsRead(id);
  const handleDelete = (id: string) => {
    deleteNotification(id);
    if (selected?.id === id) setSelected(null);
  };
  const handleDeleteActivity = (index: number) => {
    const updated = userActivities.filter((_, i) => i !== index);
    setUserActivities(updated);
    saveActivitiesToStorage(updated);
  };
  const handleClearAllActivities = () => {
    if (confirm('Are you sure you want to clear all activities?')) {
      setUserActivities([]);
      localStorage.removeItem(ACTIVITY_STORAGE_KEY);
    }
  };

  // ── Email filters
  const filteredEmailLogs = emailLogs.filter((l) => {
    const matchStatus = emailStatusFilter === 'ALL' || l.status === emailStatusFilter;
    const matchSearch =
      emailSearch === '' ||
      l.recipient?.toLowerCase().includes(emailSearch.toLowerCase()) ||
      l.type?.toLowerCase().includes(emailSearch.toLowerCase());
    return matchStatus && matchSearch;
  });

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="p-6 space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-600" />
            Notification Log
          </h1>
          <p className="text-sm text-gray-500 mt-1">Monitor system alerts and notification history.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={markAllAsRead}
            disabled={summary.unread === 0}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </button>
        </div>
      </div>

      {/* ── Tab buttons ── */}
      <div className="flex gap-3 flex-wrap">
        {[
          { key: 'ERROR_CONSOLE',  label: 'Error Console' },
          { key: 'USER_ACTIVITY',  label: 'User Activity' },
          { key: 'EMAIL_SERVICE',  label: '📧 Email Service' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => { setActiveTab(key as any); setPage(0); }}
            className={`px-6 py-3 rounded-full font-medium text-sm transition-colors ${
              activeTab === key
                ? 'bg-white border-2 border-indigo-600 text-indigo-600'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          TAB: ERROR CONSOLE
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'ERROR_CONSOLE' && (
        <>
          {/* Summary cards for error console */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <SummaryCard label="Total Errors"      value={summary.errors} icon={XCircle}  colorClass="bg-red-100 text-red-600" />
            <SummaryCard label="Unread"            value={summary.unread} icon={BellOff}  colorClass="bg-orange-100 text-orange-600" />
            <SummaryCard label="All Notifications" value={summary.total}  icon={Bell}     colorClass="bg-indigo-100 text-indigo-600" />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by title, message, source…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
                className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">All status</option>
                <option value="UNREAD">Unread</option>
                <option value="READ">Read</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 w-24">ID</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 w-28">Type</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Title</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 w-36 hidden lg:table-cell">Source</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 w-40 hidden md:table-cell">Timestamp</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 w-20">Status</th>
                    <th className="px-4 py-3 w-20"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {errorNotifications.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-gray-400">
                        Chưa có sự kiện nào được tạo ra.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((n) => {
                      const isUnread = n.status === 'unread';
                      return (
                        <tr
                          key={n.id}
                          onClick={() => setSelected(n)}
                          className={`cursor-pointer hover:bg-gray-50 transition-colors ${isUnread ? 'bg-indigo-50/30' : ''} ${selected?.id === n.id ? 'bg-indigo-50' : ''}`}
                        >
                          <td className="px-4 py-3 font-mono text-gray-500 text-sm">{n.id.substring(0, 8)}</td>
                          <td className="px-4 py-3"><TypeBadge type={n.type} /></td>
                          <td className="px-4 py-3 font-medium text-gray-900 flex items-center gap-2">
                            {isUnread && <span className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" />}
                            <span className="line-clamp-1">{n.title}</span>
                          </td>
                          <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">{n.source}</td>
                          <td className="px-4 py-3 text-gray-500 hidden md:table-cell whitespace-nowrap text-sm">{new Date(n.timestamp).toLocaleString()}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isUnread ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-500'}`}>
                              {isUnread ? 'Unread' : 'Read'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                              {isUnread && (
                                <button onClick={() => handleMarkRead(n.id)} className="p-1.5 rounded hover:bg-green-100 text-gray-400 hover:text-green-600">
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              )}
                              <button onClick={() => handleDelete(n.id)} className="p-1.5 rounded hover:bg-red-100 text-gray-400 hover:text-red-600">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, errorNotifications.length)} of {errorNotifications.length}
                  </p>
                  <div className="flex gap-1">
                    <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button key={i} onClick={() => setPage(i)} className={`w-8 h-8 text-sm rounded ${i === page ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}>
                        {i + 1}
                      </button>
                    ))}
                    <button disabled={page === totalPages - 1} onClick={() => setPage((p) => p + 1)} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {selected && (
              <div className="w-80 flex-shrink-0 bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-4 self-start sticky top-6">
                <div className="flex items-start justify-between">
                  <TypeBadge type={selected.type} />
                  <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selected.title}</p>
                  <p className="text-sm text-gray-500 mt-1">{selected.message}</p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">ID</span>
                    <span className="font-mono text-gray-700 text-xs">{selected.id.substring(0, 12)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Source</span>
                    <span className="text-gray-700">{selected.source}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Timestamp</span>
                    <span className="text-gray-700 text-xs">{new Date(selected.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${selected.status === 'unread' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-500'}`}>
                      {selected.status === 'unread' ? 'Unread' : 'Read'}
                    </span>
                  </div>
                </div>
                {selected.status === 'unread' && (
                  <button onClick={() => handleMarkRead(selected.id)} className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                    <CheckCircle className="w-4 h-4" />
                    Mark as read
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB: USER ACTIVITY
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'USER_ACTIVITY' && (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-wrap gap-3 justify-between items-center">
            <div className="flex flex-wrap gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by user name..."
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              {/* Bỏ filter status vì không có dữ liệu */}
            </div>
            {userActivities.length > 0 && (
              <button onClick={handleClearAllActivities} className="flex items-center gap-2 px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">User ID</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">User Name</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Activity</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 w-12">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {userActivities.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-400">No login activities found</td>
                  </tr>
                ) : (
                  userActivities
                    .filter(activity =>
                      activitySearch === '' ||
                      activity.userName?.toLowerCase().includes(activitySearch.toLowerCase())
                    )
                    .map((activity, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-mono text-gray-500 text-sm">{activity.userId.substring(0, 8)}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{activity.userName || 'Unknown'}</td>
                        <td className="px-4 py-3 text-gray-600">{activity.activity || 'Login'} - {activity.loginTime.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            <CheckCircle className="w-3 h-3" />
                            Success
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => handleDeleteActivity(idx)} className="p-1.5 rounded hover:bg-red-100 text-gray-400 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB: EMAIL SERVICE
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'EMAIL_SERVICE' && (
        <div className="space-y-4">

          {/* Email Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tổng email</p>
                <p className="text-2xl font-bold text-gray-900">{emailStats.total}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-green-100 text-green-600">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Gửi thành công</p>
                <p className="text-2xl font-bold text-green-600">{emailStats.sent}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center gap-4">
              <div className="p-3 rounded-lg bg-red-100 text-red-600">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Gửi thất bại</p>
                <p className="text-2xl font-bold text-red-600">{emailStats.failed}</p>
              </div>
            </div>
          </div>

          {/* Sub tab buttons + filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setEmailSubTab('logs')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
                emailSubTab === 'logs'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Lịch sử gửi email
            </button>
            <button
              onClick={() => setEmailSubTab('templates')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
                emailSubTab === 'templates'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FileText className="w-4 h-4" />
              Templates
            </button>

            {/* Filter row for logs */}
            {emailSubTab === 'logs' && (
              <div className="ml-auto flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Tìm email, loại..."
                    value={emailSearch}
                    onChange={(e) => setEmailSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48"
                  />
                </div>
                {['ALL', 'SENT', 'FAILED', 'PENDING'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setEmailStatusFilter(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                      emailStatusFilter === s
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Loading */}
          {emailLoading ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex items-center justify-center py-16">
              <div className="flex items-center gap-3 text-gray-400">
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Đang tải dữ liệu...</span>
              </div>
            </div>

          ) : emailSubTab === 'logs' ? (
            /* ── Logs table ── */
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Recipient</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Retry</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Error</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Sent At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredEmailLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-400">
                        Chưa có dữ liệu email nào
                      </td>
                    </tr>
                  ) : (
                    filteredEmailLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-700">{log.recipient}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-mono">
                            {log.type}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <EmailStatusBadge status={log.status} />
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-center">{log.retryCount}</td>
                        <td className="px-4 py-3 text-red-500 text-xs max-w-[200px] truncate">
                          {log.errorMessage || '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                          {log.sentAt ? new Date(log.sentAt).toLocaleString('vi-VN') : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          ) : (
            /* ── Templates table ── */
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Code</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Channel</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Subject</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Updated At</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {emailTemplates.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-gray-400">
                        Chưa có template nào
                      </td>
                    </tr>
                  ) : (
                    emailTemplates.map((t) => (
                      <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-mono">
                            {t.code}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                            {t.channel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">{t.subject}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                          {new Date(t.updatedAt).toLocaleString('vi-VN')}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={async () => {
                              if (!confirm('Xóa template này?')) return;
                              try {
                                await deleteTemplate(t.id);
                                setEmailTemplates((prev) => prev.filter((x) => x.id !== t.id));
                              } catch (error) {
                                console.error('Failed to delete template', error);
                                alert('Xóa template thất bại');
                              }
                            }}
                            className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs"
                          >
                            <Trash2 className="w-3 h-3" />
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}