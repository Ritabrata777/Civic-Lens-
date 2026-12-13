import { PageHeading } from '@/components/layout/PageHeading';
import { Suspense } from 'react';
import { Leaderboard } from '@/components/community/Leaderboard';
import { CivicScoreLookup } from '@/components/home/CivicScoreLookup';
import { Skeleton } from '@/components/ui/skeleton';
import { getLeaderboard } from '@/server/data';

async function LocalHeroes() {
  const entries = await getLeaderboard();
  return <Leaderboard entries={entries.slice(0, 5)} />;
}

export default async function CivicScorePage({ searchParams }: {
  searchParams: Promise<{ pin?: string | string[] }>;
}) {
  const { pin } = await searchParams;
  const initialPin = typeof pin === 'string' && /^[1-9][0-9]{5}$/.test(pin) ? pin : undefined;
  return (
    <div className="score-book mx-auto max-w-5xl">
      <PageHeading title="Civic Score" description="See how many issues your neighbourhood has reported and resolved." />
      <div className="grid items-start gap-5 sm:gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0">
          <CivicScoreLookup key={initialPin} initialPin={initialPin} />
        </div>
        <div className="min-w-0">
          <Suspense fallback={<Skeleton aria-label="Loading local heroes" className="h-48" />}>
            <LocalHeroes />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
