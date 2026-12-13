import Link from 'next/link';
import Image from 'next/image';
import type { Issue } from '@/lib/types';
import { ThumbsUp, MapPin, Tag, AlertTriangle } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { formatDistanceToNow } from 'date-fns';

type IssueCardProps = {
  issue: Issue;
};

export function IssueCard({ issue }: IssueCardProps) {
  return (
    <Link href={`/issues/${issue.id}`} className="report-print block group">
      <div className="h-full flex flex-col bg-card text-card-foreground border border-border rounded-lg overflow-hidden hover:border-primary">
        <div className="p-0 relative">
          <div className="relative h-48 w-full p-2">
            <div className="relative w-full h-full rounded-sm overflow-hidden group-hover:shadow-[0_0_20px_rgba(79,70,229,0.2)] transition-shadow duration-500">
              <Image
                src={issue.imageUrl}
                alt={issue.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            {issue.isUrgent && (
              <div className="absolute top-4 left-4 bg-red-800 text-white px-3 py-1.5 rounded-full z-10 flex items-center gap-1.5 ">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-widest font-headline">Urgent</span>
              </div>
            )}
            <div className="absolute top-4 right-4 z-10">
              <StatusBadge status={issue.status} />
            </div>
          </div>
        </div>
        <div className="flex-grow p-4 sm:p-6 pt-3 relative">
          {/* Subtle accent bar on the left */}
          <div className="absolute left-0 top-6 bottom-6 w-1 bg-gradient-to-b from-transparent via-tertiary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          
          <h3 className="text-xl sm:text-2xl font-bold font-headline leading-tight mb-3 text-foreground line-clamp-2 group-hover:underline transition-all break-words">
            {issue.title}
          </h3>
          
          <div className="flex items-center text-sm text-muted-foreground gap-2 mt-2 font-body min-w-0">
            <Tag className="w-4 h-4 shrink-0 text-primary"/> 
            <span className="truncate">{issue.category}</span>
          </div>

          <div className="flex items-center text-sm text-muted-foreground gap-2 mt-2 font-body min-w-0">
             <MapPin className="w-4 h-4 shrink-0 text-primary"/>
             <span className="truncate">{issue.location.address}</span>
          </div>
        </div>
        <div className="flex flex-wrap justify-between items-center gap-2 p-4 sm:p-6 pt-0 text-sm text-muted-foreground border-t border-outline-variant/10 mt-2">
          <div className="flex items-center gap-2 mt-3 sm:mt-4 group/btn">
            <div className="p-2 sm:p-2.5 rounded-full bg-muted group-hover/btn:bg-primary/20 transition-colors shadow-sm">
              <ThumbsUp className="w-4 h-4 text-primary group-hover/btn:text-primary transition-colors" />
            </div>
            <span className="font-headline font-bold">{issue.upvotes} Supports</span>
          </div>
          <p className="text-[11px] uppercase tracking-widest font-bold mt-3 sm:mt-4 font-body text-muted-foreground">
            {formatDistanceToNow(issue.submittedAt, { addSuffix: true })}
          </p>
        </div>
      </div>
    </Link>
  );
}
