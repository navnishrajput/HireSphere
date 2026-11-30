import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Briefcase } from 'lucide-react';
import { loginUser, clearAuthError } from '../../features/auth/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user, token } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (user && token) {
      const dest =
        user.role === 'admin'
          ? '/admin/overview'
          : user.role === 'recruiter'
            ? '/recruiter/overview'
            : '/candidate/overview';
      navigate(dest, { replace: true });
    }
  }, [user, token, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-lg p-8 shadow-level2">
        <Link to="/" className="inline-flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-[6px] bg-[#4F46E5] flex items-center justify-center text-white">
            <Briefcase className="w-4 h-4" />
          </div>
          <span className="font-display text-lg font-bold text-[#0F172A]">HireSphere</span>
        </Link>

        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Sign in to your account</h1>
        <p className="text-sm text-[#475569] mt-1">Access your ATS pipeline, applications, or console.</p>

        {error && (
          <div className="mt-4 p-3 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Email Address</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[#0F172A]">Password</label>
              <Link to="/forgot-password" className="text-xs font-medium text-[#4F46E5] hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-[6px] bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#475569]">
          New to HireSphere?{' '}
          <Link to="/register" className="font-semibold text-[#4F46E5] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
