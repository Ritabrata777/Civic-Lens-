import { getIssues } from '@/server/data';
import { IssueDataTable } from './_components/issue-data-table';
import { columns } from './_components/columns';

export default async function AdminDashboardPage() {
  const issues = await getIssues();
  const summary = [
    ['All reports', issues.length],
    ['Pending', issues.filter(issue => issue.status === 'Pending').length],
    ['In progress', issues.filter(issue => issue.status === 'In Progress').length],
    ['Resolved', issues.filter(issue => issue.status === 'Resolved').length],
  ] as const;

  return (
    <div className="space-y-6">
      <header className="glass-panel p-5 sm:p-8">
        <h1>Community reports</h1>
        <p className="text-muted-foreground mt-2">Review citizen reports, update their status and verify repairs.</p>
        <dl className="report-totals">
          {summary.map(([name, count]) => (
            <div key={name}><dt>{name}</dt><dd>{count}</dd></div>
          ))}
        </dl>
      </header>
      <IssueDataTable columns={columns} data={issues} />
    </div>
  );
}
