import { PageHeading } from '@/components/layout/PageHeading';
import { getIssues } from '@/server/data';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { IssueListClient } from '@/components/issues/IssueListClient';

export default async function IssuesPage() {
  const issues = await getIssues();
  return (
    <div className="public-index">
      <PageHeading title="Public Square" description="Find local issues and support the ones that matter to you.">
        <Link href="/report" className="field-button">Report an issue <ArrowUpRight size={18} /></Link>
      </PageHeading>
      <IssueListClient issues={issues} />
    </div>
  );
}
