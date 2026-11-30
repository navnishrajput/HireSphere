import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authAPI.resetPassword(token, { password });
      setStatus({ type: 'success', text: data.message });
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Reset failed' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-lg p-8 shadow-level2">
        <h1 className="font-display text-xl font-bold text-[#0F172A]">Choose a new password</h1>

        {status.text && (
          <div
            className={`mt-4 p-3 rounded-[6px] text-xs font-medium ${
              status.type === 'success'
                ? 'bg-[#ECFDF5] text-[#047857]'
                : 'bg-[#FEF2F2] text-[#B91C1C]'
            }`}
          >
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#4F46E5]"
          />
          <button
            type="submit"
            className="w-full h-9 rounded-[6px] bg-[#4F46E5] text-white text-sm font-semibold"
          >
            Update Password
          </button>
        </form>

        <Link to="/login" className="block text-center mt-5 text-xs font-semibold text-[#4F46E5]">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
