import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword({ email });
      setMessage(data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to process request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-lg p-8 shadow-level2">
        <h1 className="font-display text-xl font-bold text-[#0F172A]">Reset your password</h1>
        <p className="text-sm text-[#475569] mt-1">
          Enter your email address and we will send a password reset link.
        </p>

        {message && (
          <div className="mt-4 p-3 rounded-[6px] bg-[#EEF2FF] text-[#3525CD] text-xs font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#4F46E5]"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full h-9 rounded-[6px] bg-[#4F46E5] text-white text-sm font-semibold"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <Link to="/login" className="block text-center mt-5 text-xs font-semibold text-[#4F46E5]">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
