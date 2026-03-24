import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Bell, Search, LogOut, Menu, X, Coffee, Settings, User, } from 'lucide-react';
import notificationService from '../../services/NotificationService';

type LayoutNotification = {
    id: number;
    title: string;
    message: string;
    time: string;
    unread: boolean;
};
// ── Component ─────────────────────────────────────────────────────────────────
export function MainLayout({ navItems, portalLabel, user, searchPlaceholder = 'Search...', profilePath, settingsPath, }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const [notifications, setNotifications] = useState<LayoutNotification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notificationsLoading, setNotificationsLoading] = useState(false);

    const toRelativeTime = (rawTime?: string) => {
        if (!rawTime) return '';
        const timestamp = new Date(rawTime).getTime();
        if (Number.isNaN(timestamp)) return rawTime;
        const diffMs = Date.now() - timestamp;
        const diffMin = Math.floor(diffMs / 60000);
        if (diffMin < 1) return 'Just now';
        if (diffMin < 60) return `${diffMin} min ago`;
        const diffHour = Math.floor(diffMin / 60);
        if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
        const diffDay = Math.floor(diffHour / 24);
        if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
        return new Date(rawTime).toLocaleDateString('vi-VN');
    };

    const unwrap = <T,>(value: any): T => {
        if (value?.data !== undefined) return value.data as T;
        if (value?.payload !== undefined) return value.payload as T;
        return value as T;
    };

    const normalizeNotifications = (raw: any): LayoutNotification[] => {
        const resolved = unwrap<any>(raw);
        const list = Array.isArray(resolved)
            ? resolved
            : Array.isArray(resolved?.data)
                ? resolved.data
                : Array.isArray(resolved?.items)
                    ? resolved.items
                    : [];
        return list.map((item: any) => ({
            id: Number(item.id ?? 0),
            title: String(item.title ?? item.type ?? 'Notification'),
            message: String(item.content ?? item.message ?? ''),
            time: toRelativeTime(item.createdAt ?? item.timestamp),
            unread: Boolean(item.isRead === false || item.unread === true),
        }));
    };

    const parseUnreadCount = (raw: any) => {
        const resolved = unwrap<any>(raw);
        if (typeof resolved?.unreadCount === 'number') return resolved.unreadCount;
        if (typeof resolved === 'number') return resolved;
        return 0;
    };

    const fetchNotifications = async () => {
        setNotificationsLoading(true);
        try {
            const listResponse = await notificationService.getNotifications({ page: 1, limit: 5 });
            const items = normalizeNotifications(listResponse);
            setNotifications(items);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
            setNotifications([]);
        } finally {
            setNotificationsLoading(false);
        }
    };

    const fetchUnreadCount = async () => {
        try {
            const unreadResponse = await notificationService.getUnreadCount();
            const unread = parseUnreadCount(unreadResponse);
            setUnreadCount(unread);
        } catch (error) {
            console.error('Failed to fetch unread count:', error);
            setUnreadCount(0);
        }
    };

    const handleReadNotification = async (notif: LayoutNotification) => {
        try {
            if (!notif.unread) return;
            await notificationService.markAsRead(notif.id);
            setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, unread: false } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark notification as read', error);
        }
    };

    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (!notificationsOpen) return;
        fetchNotifications();
    }, [notificationsOpen]);

    const isActive = (path) => {
        // root-level portals need exact match, everything else prefix-match
        if (path === '/' || path === '/customer' || path === '/admin') {
            return location.pathname === path;
        }
        return location.pathname.startsWith(path);
    };
    const handleLogout = () => {
        navigate('/login');
    };
    return (<div className="flex h-screen bg-gray-50">
      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-amber-900 to-amber-950 text-white transition-all duration-300 flex flex-col`}>
        {/* Logo */}
        <div className="p-4 flex items-center gap-3 border-b border-amber-800">
          <div className="bg-amber-600 p-2 rounded-lg flex-shrink-0">
            <Coffee className="w-6 h-6 text-white"/>
          </div>
          {sidebarOpen && (<div>
              <h1 className="font-bold text-lg text-white">Capital Coffee</h1>
              <p className="text-xs text-amber-300">{portalLabel}</p>
            </div>)}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (<Link key={item.path} to={item.path} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${active
                    ? 'bg-amber-600 text-white'
                    : 'text-amber-100 hover:bg-amber-800 hover:text-white'}`}>
                <Icon className="w-5 h-5 flex-shrink-0"/>
                {sidebarOpen && <span className="text-sm">{item.label}</span>}
              </Link>);
        })}
        </nav>

        {/* Collapse toggle */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-4 border-t border-amber-800 hover:bg-amber-800 transition-colors flex items-center justify-center">
          {sidebarOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
        </button>
      </aside>

      {/* ── Main ────────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          {/* Search */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
              <input type="text" placeholder={searchPlaceholder} className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"/>
            </div>
          </div>

          {/* Right side: Bell | Name+Role | Avatar */}
          <div className="flex items-center gap-4 ml-4 relative">
            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none"
              >
                <Bell className="w-5 h-5 text-gray-500" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-red-500 ring-2 ring-white"></span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-900">Notifications</h3>
                    <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full font-medium">{unreadCount} New</span>
                  </div>
                  <div className="max-h-[320px] overflow-y-auto">
                    {notificationsLoading ? (
                      <div className="px-4 py-6 text-center text-gray-500 text-sm">
                        Loading notifications...
                      </div>
                    ) : notifications.length > 0 ? (
                      notifications.map(notification => (
                        <div
                          key={notification.id}
                          onClick={() => handleReadNotification(notification)}
                          className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${notification.unread ? 'bg-amber-50/30' : ''}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <p className={`text-sm ${notification.unread ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                              {notification.title}
                            </p>
                            <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{notification.time}</span>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">{notification.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-gray-500 text-sm">
                        No notifications yet.
                      </div>
                    )}
                  </div>
                  <div className="px-4 py-2 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setNotificationsOpen(false);
                        const rootPath = location.pathname.split('/')[1] || 'customer';
                        navigate(`/${rootPath}/notification`);
                      }}
                      className="w-full text-center text-sm text-amber-600 hover:text-amber-700 font-medium py-1"
                    >
                      View all notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User dropdown */}
            <div className="relative">
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.role}</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-amber-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                  {user.avatar}
                </div>
              </button>

              {userMenuOpen && (<div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-medium text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                  {profilePath && (<Link to={profilePath} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors" onClick={() => setUserMenuOpen(false)}>
                      <User className="w-4 h-4 text-gray-600"/>
                      <span className="text-sm text-gray-700">My Profile</span>
                    </Link>)}
                  {settingsPath && (<Link to={settingsPath} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors" onClick={() => setUserMenuOpen(false)}>
                      <Settings className="w-4 h-4 text-gray-600"/>
                      <span className="text-sm text-gray-700">Settings</span>
                    </Link>)}
                  <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors border-t border-gray-100 mt-2">
                    <LogOut className="w-4 h-4 text-gray-600"/>
                    <span className="text-sm text-gray-700">Sign Out</span>
                  </button>
                </div>)}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>);
}
