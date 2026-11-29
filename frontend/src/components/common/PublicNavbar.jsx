import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, CheckCircle2, LogOut, LayoutDashboard } from 'lucide-react';
import { useDispatch } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import { logout } from '../../features/auth/authSlice';
import NotificationBell from './NotificationBell';

export default function PublicNavbar() {
  const { isAuthenticated, user, role } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const dashboardPath =
    role === 'admin'
      ? '/admin/overview'
      : role === 'recruiter'
        ? '/recruiter/overview'
        : '/candidate/overview';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E2E8F0] shadow-level1">
      <div className="h-16 max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[6px] bg-[#4F46E5] flex items-center justify-center text-white">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-[#0F172A]">
              HireSphere
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link
              to="/"
              className="font-semibold text-[#4F46E5] border-b-2 border-[#4F46E5] py-5"
            >
              Browse Jobs
            </Link>
            {isAuthenticated && (
              <Link
                to={dashboardPath}
                className="font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
              >
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F2F3FF] text-[#475569] text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#006C49]" />
            ATS Network Active
          </div>

          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                {user?.name?.split(' ')[0] || 'Workspace'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-[6px] border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-[#475569] hover:text-[#0F172A] px-2 py-1.5"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="h-9 px-3.5 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-medium inline-flex items-center justify-center transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
