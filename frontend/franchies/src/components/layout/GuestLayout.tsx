import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Coffee, Menu, X, Bell } from 'lucide-react';
const navLinks = [
    { label: 'Trang chủ', to: '/' },
    { label: 'Giới thiệu', to: '/about' },
];
export function GuestLayout() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const location = useLocation();
    const isActive = (to) => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
    return (<div className="min-h-screen bg-gray-50">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left – Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="bg-amber-600 p-2 rounded-lg">
                <Coffee className="w-5 h-5 text-white"/>
              </div>
              <div className="leading-tight">
                <p className="font-bold text-gray-900 text-base leading-none">Capital Coffee</p>
                <p className="text-xs text-amber-600 font-medium">Taste the moment</p>
              </div>
            </Link>

            {/* Center – Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (<Link key={link.to} to={link.to} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive(link.to)
                ? 'bg-amber-50 text-amber-700'
                : 'text-gray-600 hover:text-amber-700 hover:bg-amber-50'}`}>
                  {link.label}
                </Link>))}
            </nav>

            {/* Right – Login */}
            <div className="flex items-center gap-3">
              {/* Notifications Bell */}
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none"
                >
                  <Bell className="w-5 h-5 text-gray-500" />
                  <span className="absolute top-1 right-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-red-500 ring-2 ring-white"></span>
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-orange-50">
                      <h3 className="font-bold text-gray-900 text-lg">Thông báo</h3>
                    </div>
                    <div className="px-6 py-12 text-center">
                      <div className="flex justify-center mb-4">
                        <div className="relative">
                          <Bell className="w-16 h-16 text-gray-200" />
                          <div className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 ring-2 ring-white">
                            <span className="text-white text-xs font-bold">!</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-base text-gray-700 font-medium">Đăng nhập để có thể trải nghiệm toàn bộ dịch vụ</p>
                    </div>
                    <div className="px-6 py-3 border-t border-gray-100 bg-gray-50">
                      <Link
                        to="/login"
                        onClick={() => setNotificationsOpen(false)}
                        className="w-full text-center text-sm bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 rounded-lg transition-colors block"
                      >
                        Đăng nhập ngay
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link to="/login" className="hidden md:inline-flex items-center rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-5 py-2 transition-colors">
                Đăng nhập
              </Link>

              {/* Mobile hamburger */}
              <button className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (<div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4 space-y-1 pt-2">
            {navLinks.map((link) => (<Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive(link.to)
                    ? 'bg-amber-50 text-amber-700'
                    : 'text-gray-600 hover:text-amber-700 hover:bg-amber-50'}`}>
                {link.label}
              </Link>))}
            <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold text-center hover:bg-amber-700 transition-colors">
              Đăng nhập
            </Link>
          </div>)}
      </header>

      {/* ── Page content ──────────────────────────────────────────────────── */}
      <Outlet />
    </div>);
}
