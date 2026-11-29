import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useDispatch } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import { logout } from '../../features/auth/authSlice';
import NotificationBell from './NotificationBell';

export default function DashboardLayout({
  navItems = [],
  roleBadge = 'WORKSPACE',
  darkSidebar = false,
  headerActions = null,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const sidebarTheme = darkSidebar
    ? 'bg-[#131B2E] text-slate-200 border-r border-slate-800'
    : 'bg-white text-[#0F172A] border-r border-[#E2E8F0]';

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div
          className={`h-16 px-5 flex items-center justify-between border-b ${
            darkSidebar ? 'border-slate-800' : 'border-[#E2E8F0]'
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[6px] bg-[#4F46E5] flex items-center justify-center text-white">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <span
                className={`font-display text-base font-bold block leading-tight ${
                  darkSidebar ? 'text-white' : 'text-[#0F172A]'
                }`}
              >
                HireSphere
              </span>
              <span
                className={`text-[10px] font-semibold tracking-wider uppercase ${
                  darkSidebar ? 'text-indigo-300' : 'text-[#4F46E5]'
                }`}
              >
                {roleBadge}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 rounded text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-[6px] text-sm font-medium transition-colors ${
                    isActive
                      ? darkSidebar
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-[#EEF2FF] text-[#3525CD] font-semibold'
                      : darkSidebar
                        ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                        : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  {Icon && <Icon className="w-4 h-4 shrink-0" />}
                  <span>{item.label}</span>
                </span>
                {item.badge != null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      darkSidebar ? 'bg-white/15 text-white' : 'bg-[#F1F5F9] text-[#475569]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div
        className={`p-3 border-t space-y-1 ${darkSidebar ? 'border-slate-800' : 'border-[#E2E8F0]'}`}
      >
        <Link
          to="/"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-sm font-medium transition-colors ${
            darkSidebar
              ? 'text-slate-300 hover:bg-white/10 hover:text-white'
              : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Public Job Board</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-sm font-medium transition-colors ${
            darkSidebar
              ? 'text-rose-300 hover:bg-rose-500/10'
              : 'text-[#B91C1C] hover:bg-[#FEF2F2]'
          }`}
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Desktop persistent sidebar */}
      <aside className={`hidden lg:block w-60 shrink-0 sticky top-0 h-screen ${sidebarTheme}`}>
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#0F172A]/40" onClick={() => setMobileOpen(false)} />
          <aside className={`relative w-64 max-w-[80vw] h-full z-10 ${sidebarTheme}`}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-[6px] border border-[#E2E8F0] text-[#475569]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="hidden sm:block text-xs text-[#475569]">
              Signed in as <span className="font-semibold text-[#0F172A]">{user?.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {headerActions}
            <NotificationBell />
            <div className="w-8 h-8 rounded-full bg-[#4F46E5] text-white text-xs font-bold flex items-center justify-center uppercase">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
