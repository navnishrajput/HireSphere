import { useEffect, useState } from 'react';
import AdminShell from '../../components/admin/AdminShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminAPI } from '../../services/api';

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState('open');
  const [loading, setLoading] = useState(true);

  const loadReports = () => {
    setLoading(true);
    adminAPI
      .getReports({ status: filter === 'all' ? undefined : filter })
      .then((res) => setReports(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
  }, [filter]);

  const handleResolve = async (id, status, action) => {
    await adminAPI.resolveReport(id, { status, action });
    loadReports();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">Reports &amp; Moderation</h1>
          <p className="text-sm text-[#475569]">
            Review flagged job postings and user accounts and apply moderation actions.
          </p>
        </div>

        <div className="flex gap-2">
          {['open', 'resolved', 'dismissed', 'all'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`h-8 px-3 rounded-[6px] text-xs font-semibold capitalize ${
                filter === st
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-12 flex justify-center">
            <LoadingSpinner label="Loading reports..." />
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-12 text-center text-sm text-[#475569]">
            No reports found.
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep._id}
                className="bg-white border border-[#E2E8F0] rounded-lg p-5 shadow-level1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#4F46E5] uppercase">
                      {rep.targetType} Report
                    </span>
                    <StatusBadge status={rep.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Target: {rep.targetId?.title || rep.targetId?.name || 'Removed Target'}
                  </p>
                  <p className="text-xs text-[#475569]">Reason: {rep.reason}</p>
                  <p className="text-[11px] text-[#94A3B8]">
                    Reported by {rep.reporter?.name} ({rep.reporter?.email}) •{' '}
                    {new Date(rep.createdAt).toLocaleString()}
                  </p>
                </div>

                {rep.status === 'open' && (
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {rep.targetType === 'Job' && (
                      <button
                        type="button"
                        onClick={() => handleResolve(rep._id, 'resolved', 'closeJob')}
                        className="h-8 px-3 rounded-[6px] bg-[#EF4444] text-white text-xs font-semibold"
                      >
                        Close Job &amp; Resolve
                      </button>
                    )}
                    {rep.targetType === 'User' && (
                      <button
                        type="button"
                        onClick={() => handleResolve(rep._id, 'resolved', 'suspendUser')}
                        className="h-8 px-3 rounded-[6px] bg-[#EF4444] text-white text-xs font-semibold"
                      >
                        Suspend User &amp; Resolve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleResolve(rep._id, 'resolved')}
                      className="h-8 px-3 rounded-[6px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-xs font-semibold"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolve(rep._id, 'dismissed')}
                      className="h-8 px-3 rounded-[6px] border border-[#E2E8F0] text-[#475569] text-xs font-semibold"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
