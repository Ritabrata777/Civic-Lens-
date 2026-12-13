import type { IssueStatus } from '@/lib/types';

type StatusBadgeProps = {
  status: IssueStatus;
  className?: string;
};

const dotColors: Record<IssueStatus, string> = {
  Pending: 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.8)]',
  Seen: 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]',
  Accepted: 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]',
  'In Progress': 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)]',
  Resolved: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]',
  Rejected: 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.8)]',
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high/80 backdrop-blur-md border border-outline-variant/20 text-on-surface text-[10px] uppercase tracking-widest font-bold font-headline transition-colors hover:bg-surface-variant ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[status]}`} />
      {status}
    </div>
  );
}
