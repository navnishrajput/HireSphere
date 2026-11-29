const STATUS_STYLES = {
  // Application statuses
  Applied: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  'Under Review': 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]',
  Shortlisted: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'Interview Scheduled': 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Selected: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  Rejected: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',

  // Company / Moderation / Job / Interview statuses
  approved: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  open: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  pending: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  rejected: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  closed: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  expired: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Scheduled: 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]',
  Rescheduled: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Completed: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  Cancelled: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  resolved: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  dismissed: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',

  // Scorecard recommendations
  'Strong Hire': 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  Hire: 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]',
  Hold: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'No Hire': 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
};

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-[6px] border text-[11px] font-semibold tracking-wide capitalize whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
}
