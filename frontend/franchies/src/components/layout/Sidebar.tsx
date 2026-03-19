import React from 'react';
import { Layers, Package, Home, ChevronRight, Ticket, ShoppingBag, History, Gift, Star, Settings, LogOut, LayoutDashboard, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
// import FPTLogo from '../assets/fpt_logo.png'; // TODO: Add FPT logo image

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
  children?: MenuItem[];
  badge?: string;
}

const adminMenuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard size={20} />,
    path: '/admin/dashboard',
  },
  {
    id: 'category',
    label: 'Quản lý danh mục',
    icon: <Layers size={20} />,
    path: '/admin/category',
  },
  {
    id: 'product',
    label: 'Quản lý sản phẩm',
    icon: <Package size={20} />,
    path: '/admin/product',
  },
  {
    id: 'coupon',
    label: 'Quản lý Coupon',
    icon: <Ticket size={20} />,
    path: '/admin/coupon',
  },
];

const userMenuItems: MenuItem[] = [
  {
    id: 'home',
    label: 'Trang chủ',
    icon: <Home size={20} />,
    path: '/',
  },
  {
    id: 'my-portal',
    label: 'Cổng My Portal',
    icon: <User size={20} />,
    path: '/customer/portal',
  },
  {
    id: 'marketplace',
    label: 'Marketplace',
    icon: <ShoppingBag size={20} />,
    path: '/marketplace',
  },
  {
    id: 'redemption-history',
    label: 'Lịch sử đổi thưởng',
    icon: <History size={20} />,
    path: '/redemption-history',
  },
  {
    id: 'redeem-points',
    label: 'Đổi điểm',
    icon: <Gift size={20} />,
    path: '/redeem-points',
  },
  {
    id: 'earn-points',
    label: 'Tích điểm',
    icon: <Star size={20} />,
    path: '/earn-points',
  },
];

interface SidebarProps {
  userRole: string;
}

const Sidebar: React.FC<SidebarProps> = ({ userRole }) => {
  const location = useLocation();

  const menuItems = userRole === 'admin' ? adminMenuItems : userMenuItems;
  const isAdmin = userRole === 'admin';

  return (
    <aside className="w-72 bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 shadow-2xl flex flex-col min-h-screen">
      {/* Logo Section */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-lg shadow-lg bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center text-white font-bold text-xl">
            FPT
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">FPT Store</h2>
            <p className="text-xs text-purple-200 font-medium">
              {isAdmin ? 'Admin Panel' : 'Loyalty Program'}
            </p>
          </div>
        </div>
        
        {/* User Profile for non-admin */}
        {!isAdmin && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 mt-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-orange-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                AJ
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">Alex Johnson</p>
                <p className="text-xs text-purple-200">Gold Member</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="mb-4">
          <p className="text-xs font-semibold text-purple-300 uppercase tracking-wider px-4 mb-3">
            Menu chính
          </p>
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.id}>
                  <Link
                    to={item.path || '#'}
                    className={`
                      group flex items-center justify-between px-4 py-3 rounded-xl
                      transition-all duration-300 ease-in-out
                      ${
                        isActive
                          ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm'
                          : 'text-purple-200 hover:bg-white/10 hover:text-white'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`
                        p-2 rounded-lg transition-colors
                        ${
                          isActive
                            ? 'bg-white/20'
                            : 'bg-white/5 group-hover:bg-white/10'
                        }
                      `}>
                        {item.icon}
                      </div>
                      <span className="font-medium text-sm">
                        {item.label}
                      </span>
                    </div>
                    
                    {isActive && (
                      <ChevronRight 
                        size={18} 
                        className="animate-pulse" 
                      />
                    )}
                    
                    {item.badge && !isActive && (
                      <span className="bg-pink-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Settings for User */}
        {!isAdmin && (
          <div className="mt-8 mb-4">
            <Link
              to="/settings"
              className={`
                group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
                ${
                  location.pathname === '/settings'
                    ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm'
                    : 'text-purple-200 hover:bg-white/10 hover:text-white'
                }
              `}
            >
              <div className={`
                p-2 rounded-lg transition-colors
                ${
                  location.pathname === '/settings'
                    ? 'bg-white/20'
                    : 'bg-white/5 group-hover:bg-white/10'
                }
              `}>
                <Settings size={20} />
              </div>
              <span className="font-medium text-sm">
                Cài đặt
              </span>
            </Link>
          </div>
        )}

        {/* Quick Actions for Admin */}
        {isAdmin && (
          <div className="mt-8 mb-4">
            <p className="text-xs font-semibold text-purple-300 uppercase tracking-wider px-4 mb-3">
              Truy cập nhanh
            </p>
            <Link
              to="/"
              className="group flex items-center gap-3 px-4 py-3 rounded-xl text-purple-200 hover:bg-white/10 hover:text-white transition-all duration-300"
            >
              <div className="p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                <Home size={20} />
              </div>
              <span className="font-medium text-sm">
                Về trang chủ
              </span>
            </Link>
          </div>
        )}
      </nav>

      {/* Logout Button */}
      {!isAdmin && (
        <div className="p-4 border-t border-white/10">
          <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all duration-300 font-medium text-sm backdrop-blur-sm">
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
