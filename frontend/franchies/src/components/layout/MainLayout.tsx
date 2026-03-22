import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Bell, Search, LogOut, Menu, X, Coffee, Settings, User, } from 'lucide-react';
import { LoginSuccessNotification } from '../LoginSuccessNotification';
// ── Component ─────────────────────────────────────────────────────────────────
export function MainLayout({ navItems, portalLabel, user, searchPlaceholder = 'Search...', profilePath, settingsPath, }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // -- State quản lý Notifications --
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    // Mock notifications data
    const mockNotifications = [
        { id: 1, title: 'Order Shipped', message: 'Your order #ORD-001 has been shipped.', time: '2 hours ago', unread: true },
        { id: 2, title: 'New Promotion', message: 'Get 20% off on all espresso drinks today!', time: '5 hours ago', unread: true },
        { id: 3, title: 'Points Claimed', message: 'You have successfully claimed 50 points.', time: '1 day ago', unread: false },
        { id: 4, title: 'Store Alert', message: 'The nearby store is closing early today.', time: '2 days ago', unread: false },
        { id: 5, title: 'Welcome!', message: 'Welcome to Capital Coffee!', time: '1 week ago', unread: false },
    ];

    // Hàm gọi API thực tế
    const fetchNotifications = async () => {
        try {
            // Mẫu để dùng API từ class userNotificationService khi backend sẵn sàng:
            // const data = await userNotificationService.getRecent(5);
            // setNotifications(data.items || []);
            // setUnreadCount(data.unreadCount || 0); // Phụ thuộc vào response BE

            // Tạm thời mình map mảng mock vào state
            setNotifications(mockNotifications);
            setUnreadCount(mockNotifications.filter(n => n.unread).length);
        } catch (error) {
            console.error('Lỗi khi tải thông báo:', error);
        }
    };

    // Hàm đánh dấu đã đọc một Notification
    const handleReadNotification = async (notif: any) => {
        try {
            // Uncomment dòng dưới khi nối API thực
            // await userNotificationService.markAsRead(notif.id);
            setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, unread: false } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Không thể đổi trạng thái thông báo', error);
        }
    };

    // Tự động tải Noti khi component mount
    useEffect(() => {
        fetchNotifications();

        // Bạn có thể dùng setInterval để lấy thông báo mới theo định kỳ
        // const intervalId = setInterval(fetchNotifications, 30000); // 30s
        // return () => clearInterval(intervalId);
    }, []);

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
      {/* Login Success Notification */}
      <LoginSuccessNotification />
      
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
                    {notifications.length > 0 ? (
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
