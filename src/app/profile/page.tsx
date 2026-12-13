import Link from 'next/link';
import { getIssuesByUserId, getRewardClaimSummary, getRewardClaimsByUserId, getSOSAlertsBySender, getSOSAlertsForHero, getUserById } from '@/server/data';
import { IssueCard } from '@/components/issues/IssueCard';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProfilePhotoForm } from '@/components/profile/ProfilePhotoForm';
import { RewardClaimControls } from '@/components/profile/RewardClaimControls';
import { SOSDashboard } from '@/components/profile/SOSDashboard';
import { Badge } from '@/components/ui/badge';
import { CheckSquare, Hourglass, Award, Gift, ExternalLink } from 'lucide-react';

import { redirect } from 'next/navigation';
import { SOS_HELP_REWARD_POINTS } from '@/lib/rewards';
import { getAuthUserId } from '@/lib/auth-server';

function rewardStatusTone(status: "Pending" | "Paid" | "Rejected") {
  if (status === "Paid") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
  }
  if (status === "Rejected") {
    return "border-rose-500/30 bg-rose-500/10 text-rose-400";
  }
  return "border-amber-500/30 bg-amber-500/10 text-amber-400";
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams?: Promise<{ sos?: string }>;
}) {
  const userId = await getAuthUserId();

  if (!userId) {
    redirect('/login');
  }
  const resolvedSearchParams = searchParams ? await searchParams : undefined;

  const [user, userIssues, helperAlerts, sentAlerts, rewardSummary, rewardClaims] = await Promise.all([
    getUserById(userId),
    getIssuesByUserId(userId),
    getSOSAlertsForHero(userId),
    getSOSAlertsBySender(userId),
    getRewardClaimSummary(userId),
    getRewardClaimsByUserId(userId),
  ]);

  const totalIssues = userIssues.length;
  const resolvedIssues = userIssues.filter(i => i.status === 'Resolved').length;
  const pendingIssues = totalIssues - resolvedIssues;
  const sosRewards = user?.rewardPoints || 0;
  const sosHelpsCount = Math.floor(sosRewards / SOS_HELP_REWARD_POINTS);
  const claimableMaticValue = rewardSummary.maticAmount.toFixed(2);
  const latestRewardClaims = rewardClaims.slice(0, 3);

  return (
    <div className="profile-book space-y-8 sm:space-y-12">
      <div className="profile-cover relative overflow-hidden group">
        <div className="flex flex-col gap-5 sm:gap-6 px-4 py-5 sm:px-8 sm:py-10 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8 min-w-0">
            <div className="relative group/avatar shrink-0">
              <Avatar className="relative h-20 w-20 sm:h-28 sm:w-28 border-[3px] border-background">
                <AvatarImage src={user?.avatarUrl} alt={user?.name} className="object-cover" />
                <AvatarFallback className="text-2xl sm:text-4xl bg-surface-container text-primary font-headline font-bold">{user?.name.charAt(0)}</AvatarFallback>
              </Avatar>

            </div>
            <div className="space-y-2 min-w-0">
              <div>
                <h1 className="text-2xl sm:text-4xl font-black font-headline tracking-tighter text-foreground drop-shadow-sm pb-1 break-words">{user?.name}</h1>
                <p className="text-tertiary/80 font-headline uppercase tracking-widest text-xs font-bold mt-1">
                  {user?.role === 'admin' ? 'System Administrator' : 'Community Contributor'}
                </p>
              </div>
              <p className="max-w-xl text-sm text-on-surface-variant font-body">
                Your photo appears alongside your public reports.
              </p>
            </div>
          </div>
          <div className="lg:self-start lg:mt-2">
            <ProfilePhotoForm />
          </div>
        </div>
      </div>

      <div className="profile-ledger grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Panel 1: Community points */}
        <div className="flex flex-col rounded-[24px] glass-panel border border-outline-variant/10 p-4 sm:p-6 relative overflow-hidden group hover:bg-muted hover:border-primary/20 transition-all duration-300">
           <div className="flex flex-row items-center justify-between space-y-0 pb-4">
             <h3 className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">Community Points</h3>
             <Award className="h-5 w-5 text-primary/50" />
           </div>
           <div className="flex flex-col mt-auto pt-2">
             <div className="text-4xl font-black text-on-surface font-headline">{rewardSummary.totalPoints}</div>
             <p className="text-xs text-on-surface-variant/60 font-body mt-2">
               From {resolvedIssues} resolved issues and {sosHelpsCount} SOS help{sosHelpsCount === 1 ? '' : 's'}
             </p>
           </div>
        </div>

        {/* Panel 2 (Double Wide): Redeemable Value */}
        <div className="flex flex-col rounded-[24px] glass-panel backdrop-blur-3xl border border-secondary/10 p-4 sm:p-6 relative overflow-hidden group hover:border-secondary/30 transition-all duration-300 md:col-span-3 md:order-last">
           
           <div className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
             <h3 className="text-[11px] font-bold uppercase tracking-widest text-primary">Redeemable Value</h3>
             <Gift className="h-5 w-5 text-primary/80" />
           </div>
           
           <div className="flex flex-col relative z-10 space-y-6 mt-2">
              <div>
                <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-3xl sm:text-5xl font-black text-foreground font-headline tracking-tighter">{claimableMaticValue}</span>
                    <span className="text-lg sm:text-xl font-bold text-primary">MATIC</span>
                </div>
                <p className="text-xs text-on-surface-variant/80 font-body mt-2">
                  {rewardSummary.claimUnits > 0
                    ? `${rewardSummary.claimablePoints} points are ready to redeem right now.`
                    : `150 points = 10 MATIC. ${rewardSummary.pointsUntilNextClaim} more point${rewardSummary.pointsUntilNextClaim === 1 ? '' : 's'} to unlock the next claim.`}
                </p>
              </div>

              <RewardClaimControls
                walletAddress={user?.walletAddress}
                claimUnits={rewardSummary.claimUnits}
                claimablePoints={rewardSummary.claimablePoints}
                claimableMaticAmount={rewardSummary.maticAmount}
                pointsUntilNextClaim={rewardSummary.pointsUntilNextClaim}
                hasPendingClaim={rewardSummary.hasPendingClaim}
                isAdmin={user?.role === 'admin'}
              />

              {latestRewardClaims.length > 0 && (
                <div className="space-y-3 rounded-[16px] border border-outline-variant/10 bg-muted/50 p-4 mt-6">
                  <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Recent Claims</p>
                  <div className="space-y-3">
                    {latestRewardClaims.map((claim) => (
                      <div key={claim.id} className="flex flex-col gap-3 rounded-[12px] border border-outline-variant/10 bg-surface-container-low/50 p-3 sm:flex-row sm:items-center sm:justify-between hover:bg-surface-container-high transition-colors">
                        <div>
                          <p className="text-sm font-bold font-headline text-on-surface">
                            {claim.maticAmount.toFixed(2)} MATIC
                            <span className="ml-2 text-[11px] font-normal tracking-wide text-primary/80">{claim.pointsRedeemed} points</span>
                          </p>
                          <p className="text-xs text-on-surface-variant/60 font-body mt-0.5">
                            Requested {new Date(claim.requestedAt).toLocaleDateString()}
                          </p>
                          {claim.note && (
                            <p className="mt-1 text-xs text-primary/80 font-body italic">{claim.note}</p>
                          )}
                          {claim.txHash && (
                            <Link
                              href={`https://www.oklink.com/amoy/tx/${claim.txHash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-primary hover:text-primary transition-colors"
                            >
                              Payout Tx <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                        <Badge variant="outline" className={`font-headline uppercase tracking-widest font-bold text-[10px] px-3 py-1 border-0 rounded-full ${rewardStatusTone(claim.status)}`}>
                          {claim.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
           </div>
        </div>

        {/* Panel 3: Issues Resolved */}
        <div className="flex flex-col rounded-[24px] glass-panel border border-outline-variant/10 p-4 sm:p-6 relative overflow-hidden group hover:bg-muted hover:border-emerald-500/20 transition-all duration-300">
           <div className="flex flex-row items-center justify-between space-y-0 pb-4">
             <h3 className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">Issues Resolved</h3>
             <CheckSquare className="h-5 w-5 text-emerald-400/50" />
           </div>
           <div className="flex flex-col mt-auto pt-2">
             <div className="text-4xl font-black text-emerald-400 font-headline">{resolvedIssues}</div>
             <p className="text-xs text-on-surface-variant/60 font-body mt-2">out of {totalIssues} submitted</p>
           </div>
        </div>

        {/* Panel 4: Active/Pending Issues */}
        <div className="flex flex-col rounded-[24px] glass-panel border border-outline-variant/10 p-4 sm:p-6 relative overflow-hidden group hover:bg-muted hover:border-amber-500/20 transition-all duration-300">
           <div className="flex flex-row items-center justify-between space-y-0 pb-4">
             <h3 className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">Active Issues</h3>
             <Hourglass className="h-5 w-5 text-amber-400/50" />
           </div>
           <div className="flex flex-col mt-auto pt-2">
             <div className="text-4xl font-black text-amber-400 font-headline">{pendingIssues}</div>
             <p className="text-xs text-on-surface-variant/60 font-body mt-2">Awaiting resolution</p>
           </div>
        </div>
      </div>

      {/* Emergency SOS Dashboard Section */}
      <SOSDashboard
        helperAlerts={helperAlerts}
        sentAlerts={sentAlerts}
        currentUserId={userId}
        defaultTab={resolvedSearchParams?.sos}
      />

      <div className="pt-4 sm:pt-8">
        <h2 className="text-xl sm:text-2xl font-black font-headline tracking-tighter text-on-surface mb-6 sm:mb-8 pl-4 border-l-4 border-primary">Your Submitted Issues</h2>
        {userIssues.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {userIssues.map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-6 sm:p-16 text-center rounded-2xl sm:rounded-[32px] border border-dashed border-outline-variant/30 bg-muted/40">
            <p className="text-lg font-headline font-bold text-on-surface">You haven&apos;t submitted any issues yet.</p>
            <p className="text-on-surface-variant mt-2 font-body text-sm">When you do, they will appear here as glowing artifacts of your community service.</p>
          </div>
        )}
      </div>
    </div>
  );
}
