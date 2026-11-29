import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-5 h-5';
  return (
    <div className="inline-flex items-center gap-2 text-sm text-[#475569]">
      <Loader2 className={`${iconSize} animate-spin text-[#4F46E5]`} />
      {label && <span>{label}</span>}
    </div>
  );
}
