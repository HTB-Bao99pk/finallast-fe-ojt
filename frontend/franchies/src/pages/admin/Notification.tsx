import { useState, useEffect, useCallback } from 'react';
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
} from 'lucide-react';


// ─── Mock data — xoá đi sau khi gắn API thật ──────────────────────────────
const MOCK_SUMMARY = { total: 142, unread: 18, errors: 5, warnings: 14 };

const MOCK_LOGS = [
  {
    id: 'NTF-001',
    type: 'ERROR' as const,
    title: 'Payment gateway timeout',
    message: 'Franchise #12 failed to process payment for order ORD-3302. Gateway returned 504.',
    source: 'Payment Service',
    timestamp: '2026-03-15 10:14:22',
    status: 'unread',
  },
  {
    id: 'NTF-002',
    type: 'WARNING' as const,
    title: 'Low inventory threshold reached',
    message: 'Coffee beans stock at Riverside Brew #08 dropped below 10 kg.',
    source: 'Inventory Service',
    timestamp: '2026-03-15 09:55:10',
    status: 'unread',
  },
  {
    id: 'NTF-003',
    type: 'SUCCESS' as const,
    title: 'Supplier contract renewed',
    message: 'Contract with Premium Beans Co. was automatically renewed for 12 months.',
    source: 'Contract Service',
    timestamp: '2026-03-15 08:30:00',
    status: 'read',
  },
  {
    id: 'NTF-004',
    type: 'INFO' as const,
    title: 'New supplier registration',
    message: 'GreenLeaf Supplies submitted a registration request awaiting admin approval.',
    source: 'Supplier Service',
    timestamp: '2026-03-14 17:22:48',
    status: 'read',
  },
  {
    id: 'NTF-005',
    type: 'ERROR' as const,
    title: 'ERP sync failed',
    message: 'Daily ERP reconciliation job failed. Check ERP integration logs for details.',
    source: 'ERP Service',
    timestamp: '2026-03-14 12:00:05',
    status: 'unread',
  },
  {
    id: 'NTF-006',
    type: 'WARNING' as const,
    title: 'Compliance review due',
    message: 'City Center #15 must complete quarterly food safety review by 2026-03-20.',
    source: 'Compliance Service',
    timestamp: '2026-03-14 09:00:00',
    status: 'read',
  },
  {
    id: 'NTF-007',
    type: 'SUCCESS' as const,
    title: 'Order fulfilled',
    message: 'Order ORD-3290 delivered to North Region warehouse. All items confirmed.',
    source: 'Order Service',
    timestamp: '2026-03-13 16:45:33',
    status: 'read',
  },
  {
    id: 'NTF-008',
    type: 'INFO' as const,
    title: 'Scheduled maintenance window',
    message: 'System maintenance scheduled for 2026-03-20 02:00–04:00 UTC.',
    source: 'System',
    timestamp: '2026-03-13 11:00:00',
    status: 'read',
  },
];
// ─────────────────────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<string, any> = {
  ERROR:   { icon: XCircle,       color: 'text-red-600',    bg: 'bg-red-100',    badge: 'bg-red-100 text-red-700' },
  WARNING: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-100', badge: 'bg-yellow-100 text-yellow-700' },
  SUCCESS: { icon: CheckCircle,   color: 'text-green-600',  bg: 'bg-green-100',  badge: 'bg-green-100 text-green-700' },
  INFO:    { icon: Info,          color: 'text-blue-600',   bg: 'bg-blue-100',   badge: 'bg-blue-100 text-blue-700' },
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
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.badge}`}>
      <Icon className="w-3 h-3" />
      {type}
    </span>
  );
}

export function Notification() {
  const [logs, setLogs] = useState(MOCK_LOGS);
  const [summary, setSummary] = useState(MOCK_SUMMARY);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<any>(null);

  const PAGE_SIZE = 10;

  // ── Fetch from API (gắn vào đây khi có backend) ──────────────────────────
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: bỏ comment dòng dưới khi backend sẵn sàng, xoá MOCK_LOGS
      // const data = await notificationService.getLogs({
      //   page,
      //   size: PAGE_SIZE,
      //   type: typeFilter !== 'ALL' ? typeFilter : undefined,
      //   status: statusFilter !== 'ALL' ? statusFilter.toLowerCase() : undefined,
      //   search: search || undefined,
      // });
      // setLogs(data.content ?? data);
      // setSummary(await notificationService.getSummary());
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, statusFilter, search]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  // ── Local filtering on mock data ──────────────────────────────────────────
  const filtered = logs.filter((n) => {
    const matchType   = typeFilter === 'ALL' || n.type === typeFilter;
    const matchStatus = statusFilter === 'ALL' || n.status === statusFilter.toLowerCase();
    const matchSearch = !search
      || n.title.toLowerCase().includes(search.toLowerCase())
      || n.message.toLowerCase().includes(search.toLowerCase())
      || n.source.toLowerCase().includes(search.toLowerCase());
    return matchType && matchStatus && matchSearch;
  });

  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  // ── Actions (mock — thay bằng API call khi cần) ───────────────────────────
  const handleMarkRead = async (id: string) => {
    // await notificationService.markAsRead(id);
    setLogs((prev) => prev.map((n) => n.id === id ? { ...n, status: 'read' } : n));
  };

  const handleMarkAllRead = async () => {
    // await notificationService.markAllAsRead();
    setLogs((prev) => prev.map((n) => ({ ...n, status: 'read' })));
    setSummary((prev) => ({ ...prev, unread: 0 }));
  };

  const handleDelete = async (id: string) => {
    // await notificationService.deleteById(id);
    setLogs((prev) => prev.filter((n) => n.id !== id));
    if (selected?.id === id) setSelected(null);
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
            onClick={fetchLogs}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard label="Total Notifications" value={summary.total}   icon={Bell}          colorClass="bg-indigo-100 text-indigo-600" />
        <SummaryCard label="Unread"               value={summary.unread}  icon={BellOff}       colorClass="bg-orange-100 text-orange-600" />
        <SummaryCard label="Errors"               value={summary.errors}  icon={XCircle}       colorClass="bg-red-100 text-red-600" />
        <SummaryCard label="Warnings"             value={summary.warnings} icon={AlertTriangle} colorClass="bg-yellow-100 text-yellow-600" />
      </div>

      {/* Filters */}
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
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All types</option>
            <option value="ERROR">Error</option>
            <option value="WARNING">Warning</option>
            <option value="SUCCESS">Success</option>
            <option value="INFO">Info</option>
          </select>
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

      {/* Table + Detail panel */}
      <div className="flex gap-4">
        {/* Table */}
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
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    No notifications found.
                  </td>
                </tr>
              ) : (
                paginated.map((n) => {
                  const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.INFO;
                  const Icon = cfg.icon;
                  const isUnread = n.status === 'unread';
                  return (
                    <tr
                      key={n.id}
                      onClick={() => setSelected(n)}
                      className={`cursor-pointer hover:bg-gray-50 transition-colors ${isUnread ? 'bg-indigo-50/30' : ''} ${selected?.id === n.id ? 'bg-indigo-50' : ''}`}
                    >
                      <td className="px-4 py-3 font-mono text-gray-500">{n.id}</td>
                      <td className="px-4 py-3"><TypeBadge type={n.type} /></td>
                      <td className="px-4 py-3 font-medium text-gray-900 flex items-center gap-2">
                        {isUnread && <span className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" />}
                        <span className="line-clamp-1">{n.title}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">{n.source}</td>
                      <td className="px-4 py-3 text-gray-500 hidden md:table-cell whitespace-nowrap">{n.timestamp}</td>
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
                Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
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
                <span className="font-mono text-gray-700">{selected.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Source</span>
                <span className="text-gray-700">{selected.source}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Timestamp</span>
                <span className="text-gray-700 text-xs">{selected.timestamp}</span>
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
    </div>
  );

}