import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

// Helper functions for localStorage management
const ACTIVITY_STORAGE_KEY = 'user_activities';
const ACTIVITY_TTL_DAYS = 7;

function saveActivitiesToStorage(activities: any[]) {
  const data = {
    activities,
    timestamp: new Date().toISOString(),
  };
  localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(data));
}

function getActivitiesFromStorage() {
  const data = localStorage.getItem(ACTIVITY_STORAGE_KEY);
  if (!data) return [];
  
  try {
    const parsed = JSON.parse(data);
    const savedTime = new Date(parsed.timestamp).getTime();
    const now = new Date().getTime();
    const daysDiff = (now - savedTime) / (1000 * 60 * 60 * 24);
    
    // If older than 7 days, clear it
    if (daysDiff > ACTIVITY_TTL_DAYS) {
      localStorage.removeItem(ACTIVITY_STORAGE_KEY);
      return [];
    }
    
    return parsed.activities || [];
  } catch (err) {
    console.error('Error parsing activities from storage:', err);
    return [];
  }
}


// ─── Mock data — xoá đi sau khi gắn API thật ──────────────────────────────
// const MOCK_SUMMARY = { total: 142, unread: 18, errors: 5, warnings: 14 };
// const MOCK_LOGS = [...];

const TYPE_CONFIG: Record<string, any> = {
  ERROR:   { icon: XCircle,       color: 'text-red-600',    bg: 'bg-red-100',    badge: 'bg-red-100 text-red-700' },
  WARNING: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-100', badge: 'bg-yellow-100 text-yellow-700' },
  SUCCESS: { icon: CheckCircle,   color: 'text-green-600',  bg: 'bg-green-100',  badge: 'bg-green-100 text-green-700' },
  INFO:    { icon: Info,          color: 'text-blue-600',   bg: 'bg-blue-100',   badge: 'bg-blue-100 text-blue-700' },
};

const ACTIVITY_TYPE_CONFIG: Record<string, any> = {
  CREATE: { icon: Plus, color: 'text-green-600', bg: 'bg-green-100', badge: 'bg-green-100 text-green-700' },
  EDIT: { icon: Edit2, color: 'text-blue-600', bg: 'bg-blue-100', badge: 'bg-blue-100 text-blue-700' },
  DELETE: { icon: Trash2, color: 'text-red-600', bg: 'bg-red-100', badge: 'bg-red-100 text-red-700' },
};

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

function ActivityBadge({ type }: any) {
  const cfg = ACTIVITY_TYPE_CONFIG[type] ?? ACTIVITY_TYPE_CONFIG.CREATE;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.badge}`}>
      <cfg.icon className="w-3 h-3" />
      {type}
    </span>
  );
}

export function Notification() {
  const navigate = useNavigate();
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotification();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [activitySearch, setActivitySearch] = useState('');
  const [activityStatusFilter, setActivityStatusFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'ERROR_CONSOLE' | 'USER_ACTIVITY'>('ERROR_CONSOLE');
  const [userActivities, setUserActivities] = useState<Array<{ userId: string; loginTime: Date; userName?: string; activity?: string }>>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Fetch all users from API
  useEffect(() => {
    const fetchAllUsers = async () => {
      setLoadingUsers(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.warn('[Notification] No token found, skipping user fetch');
          return;
        }
        
        const response = await fetch('/api/auth-service/admin/customers/all-profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          console.error('[Notification] Failed to fetch users:', response.status);
          return;
        }
        
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          setAllUsers(result.data);
        }
      } catch (err) {
        console.error('[Notification] Error fetching users:', err);
      } finally {
        setLoadingUsers(false);
      }
    };
    
    fetchAllUsers();
  }, []);

  // Load activities from localStorage on mount
  useEffect(() => {
    const stored = getActivitiesFromStorage();
    setUserActivities(stored.map(a => ({
      ...a,
      loginTime: new Date(a.loginTime),
    })));
  }, []);

  // Track registration on mount
  useEffect(() => {
    const userRegistered = localStorage.getItem('user_registered');
    if (userRegistered) {
      try {
        const registration = JSON.parse(userRegistered);
        const newActivity = {
          userId: 'pending', // Will be updated when user logs in
          loginTime: new Date(registration.timestamp),
          userName: 'New User',
          activity: 'Registration',
        };
        console.log('[Notification] Adding registration activity:', newActivity);
        setUserActivities(prev => {
          const isDuplicate = prev.some(a => a.activity === 'Registration' && 
            Math.abs(a.loginTime.getTime() - newActivity.loginTime.getTime()) < 1000);
          if (!isDuplicate) {
            const updated = [newActivity, ...prev];
            saveActivitiesToStorage(updated);
            return updated;
          }
          return prev;
        });
        localStorage.removeItem('user_registered');
      } catch (err) {
        console.error('[Notification] Error parsing user_registered:', err);
      }
    }
  }, []);

  // Track login on mount and when activeTab changes
  useEffect(() => {
    const userSession = localStorage.getItem('user_session');
    if (userSession) {
      try {
        const session = JSON.parse(userSession);
        // Find user name from allUsers
        const user = allUsers.find(u => u.id === session.userId);
        const newActivity = {
          userId: session.userId,
          loginTime: new Date(session.loginTime),
          userName: user?.name || session.userName || 'Unknown',
          activity: 'Login',
        };
        console.log('[Notification] Adding login activity:', newActivity);
        setUserActivities(prev => {
          // Check if this login is already recorded
          const isDuplicate = prev.some(a => a.userId === session.userId && 
            Math.abs(a.loginTime.getTime() - newActivity.loginTime.getTime()) < 1000);
          if (!isDuplicate) {
            const updated = [newActivity, ...prev];
            saveActivitiesToStorage(updated);
            return updated;
          }
          return prev;
        });
        localStorage.removeItem('user_session');
      } catch (err) {
        console.error('[Notification] Error parsing user_session:', err);
      }
    }
  }, [activeTab, allUsers]);

  // Clear notification badge when Notification page loads
  useEffect(() => {
    localStorage.removeItem('user_session');
  }, []);

  const PAGE_SIZE = 10;

  // Calculate summary from notifications
  const summary = {
    total: notifications.length,
    unread: notifications.filter(n => n.status === 'unread').length,
    errors: notifications.filter(n => n.type === 'ERROR').length,
  };

  // Filter to only ERROR notifications
  const errorNotifications = notifications.filter(n => n.type === 'ERROR');

  const paginated = errorNotifications.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(errorNotifications.length / PAGE_SIZE);

  // Actions
  const handleMarkRead = (id: string) => {
    markAsRead(id);
  };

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

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-600" />
            Notification Log
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor system alerts and notification history.
          </p>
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

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <SummaryCard label="Total Errors" value={summary.errors}  icon={XCircle}       colorClass="bg-red-100 text-red-600" />
        <SummaryCard label="Unread"       value={summary.unread}  icon={BellOff}       colorClass="bg-orange-100 text-orange-600" />
        <SummaryCard label="All Notifications" value={summary.total}   icon={Bell}          colorClass="bg-indigo-100 text-indigo-600" />
      </div>

      {/* Type Filter Tabs */}
      <div className="flex gap-3 flex-wrap">
        <button
          onClick={() => { setActiveTab('ERROR_CONSOLE'); setPage(0); }}
          className={`px-6 py-3 rounded-full font-medium text-sm transition-colors ${
            activeTab === 'ERROR_CONSOLE'
              ? 'bg-white border-2 border-indigo-600 text-indigo-600'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          Error Console
        </button>
        <button
          onClick={() => { setActiveTab('USER_ACTIVITY'); setPage(0); }}
          className={`px-6 py-3 rounded-full font-medium text-sm transition-colors ${
            activeTab === 'USER_ACTIVITY'
              ? 'bg-white border-2 border-indigo-600 text-indigo-600'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          User Activity
        </button>
      </div>

      {/* Filters & Table */}
      <>
      {activeTab === 'ERROR_CONSOLE' ? (
        <>
          {/* Error Console Filters */}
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

          {/* Error Console Table */}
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
                      const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.INFO;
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
                                <button
                                  title="Mark as read"
                                  onClick={() => handleMarkRead(n.id)}
                                  className="p-1.5 rounded hover:bg-green-100 text-gray-400 hover:text-green-600 transition-colors"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                title="Delete"
                                onClick={() => handleDelete(n.id)}
                                className="p-1.5 rounded hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors"
                              >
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

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, errorNotifications.length)} of {errorNotifications.length}
                  </p>
                  <div className="flex gap-1">
                    <button
                      disabled={page === 0}
                      onClick={() => setPage((p) => p - 1)}
                      className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i}
                        onClick={() => setPage(i)}
                        className={`w-8 h-8 text-sm rounded ${i === page ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      disabled={page === totalPages - 1}
                      onClick={() => setPage((p) => p + 1)}
                      className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Detail panel */}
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
                  <button
                    onClick={() => handleMarkRead(selected.id)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Mark as read
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* User Activity Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-wrap gap-3 justify-between items-center">
            <div className="flex flex-wrap gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by title, message, source…"
                  value={activitySearch}
                  onChange={(e) => { setActivitySearch(e.target.value); setPage(0); }}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={activityStatusFilter}
                  onChange={(e) => { setActivityStatusFilter(e.target.value); setPage(0); }}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ALL">All status</option>
                  <option value="SUCCESS">Success</option>
                  <option value="FAILED">Failed</option>
                </select>
              </div>
            </div>
            {userActivities.length > 0 && (
              <button
                onClick={handleClearAllActivities}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
            )}
          </div>

          {/* User Activity Table */}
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
                    <td colSpan={4} className="text-center py-12 text-gray-400">
                      No login activities found
                    </td>
                  </tr>
                ) : (
                  userActivities.map((activity, idx) => (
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
                        <button
                          onClick={() => handleDeleteActivity(idx)}
                          className="p-1.5 rounded hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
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
      </>
    </div>
  );

}