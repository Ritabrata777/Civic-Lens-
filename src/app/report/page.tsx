import { PageHeading } from '@/components/layout/PageHeading';
import { IssueForm } from '@/components/issues/IssueForm';
import { redirect } from 'next/navigation';
import { isUserLoggedIn } from '@/lib/auth-server';

export default async function ReportIssuePage() {
  const isLoggedIn = await isUserLoggedIn();
  if (!isLoggedIn) redirect('/login?next=/report');
  return (
    <div className="report-sheet">
      <PageHeading title="Report an issue" description="Mark the location and describe what needs attention." />
      <IssueForm isLoggedIn={isLoggedIn} />
    </div>
  );
}
