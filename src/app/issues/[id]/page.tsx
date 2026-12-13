import Link from 'next/link';

import { getIssueById, getUserById } from '@/server/data';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/issues/StatusBadge';
import { MapPin, Calendar, Hash, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { IssueTimeline } from '@/components/issues/IssueTimeline';
import { IssueActions } from '@/components/issues/IssueActions';
import MapComponent from '@/components/shared/Map';
import { Separator } from '@/components/ui/separator';
import { BlockchainVerificationCard } from '@/components/issues/BlockchainVerificationCard';
import { IssueImageLightbox } from '@/components/issues/IssueImageLightbox';

import { isUserLoggedIn } from '@/lib/auth-server';



export default async function IssueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const issue = await getIssueById(id);
  if (!issue) {
    notFound();
  }

  const user = await getUserById(issue.submittedBy);
  const isLoggedIn = await isUserLoggedIn();

  return (
    <div className="issue-record grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
      <Link className="record-back lg:col-span-3" href="/issues">&larr; Public Square</Link>
      {/* Issue Detail Card */}
      <div className="min-w-0 lg:col-span-2 space-y-5 sm:space-y-6">
        <Card>
          <div className="relative h-52 sm:h-64 w-full bg-muted overflow-hidden rounded-t-lg">
            {issue.imageUrl ? (
              <IssueImageLightbox
                imageUrl={issue.imageUrl}
                title={issue.title}
                imageHint={issue.imageHint}
                className="h-full w-full rounded-t-lg"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <span className="flex items-center gap-2"><MapPin className="h-5 w-5" /> No Image Provided</span>
              </div>
            )}
          </div>
          <CardHeader>
            <div className="flex flex-wrap justify-between items-start gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Hash className="h-4 w-4" />
                  <span>Issue #{issue.id}</span>
                  <span>•</span>
                  <Calendar className="h-4 w-4" />
                  <span>{format(issue.submittedAt, "PPP")}</span>
                </div>
                <CardTitle className="break-words text-2xl font-headline">{issue.title}</CardTitle>
              </div>
              <StatusBadge status={issue.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="prose dark:prose-invert max-w-none break-words">
              <p>{issue.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
              <span className="text-muted-foreground">Category:</span>
              <span>{issue.category}</span>
            </div>

            {issue.licensePlate && (
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium mt-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-md">
                <span className="text-yellow-600 dark:text-yellow-500 font-bold">Vehicle No:</span>
                <span className="font-mono text-foreground">{issue.licensePlate}</span>
                {issue.violationType && (
                  <span className="text-muted-foreground ml-2 text-xs">({issue.violationType})</span>
                )}
              </div>
            )}

            <Separator />

            <h3 className="font-semibold text-lg pt-2">History & Updates</h3>
            <IssueTimeline updates={issue.updates} />

          </CardContent>
        </Card>

        {issue.resolutionEvidence && (
          <Card className="border-green-500/20 bg-green-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex flex-wrap items-center gap-2 text-green-700 dark:text-green-400 text-lg sm:text-xl">
                <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" />
                <span>Proof of Fix</span>
                <span className="text-xs font-normal text-muted-foreground sm:ml-auto bg-background/50 px-2.5 py-1 rounded-full border">
                  Verified by Admin
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Before</p>
                  <div className="relative h-48 w-full rounded-lg overflow-hidden border bg-background">
                    {issue.imageUrl ? (
                      <IssueImageLightbox
                        imageUrl={issue.imageUrl}
                        title="Original Issue (Before)"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground bg-muted">No Image</div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-green-600/80 dark:text-green-400/80 uppercase tracking-wide">After (Resolved)</p>
                  <div className="relative h-48 w-full rounded-lg overflow-hidden border bg-background ring-2 ring-green-500/20">
                    <IssueImageLightbox
                      imageUrl={issue.resolutionEvidence.imageUrl}
                      title="Resolution Proof (After)"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
              {issue.resolutionEvidence.notes && (
                <div className="mt-4 p-3 bg-background/50 rounded-md border text-sm">
                  <span className="font-semibold text-foreground">Admin Note: </span>
                  <span className="text-muted-foreground">&ldquo;{issue.resolutionEvidence.notes}&rdquo;</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="space-y-6">
        <Card>

          <CardContent>
            <IssueActions issueId={issue.id} initialUpvotes={issue.upvotes} isLoggedIn={isLoggedIn} />
          </CardContent>
        </Card>



        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-lg">Submitted By</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={user?.avatarUrl} alt={user?.name} />
              <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-muted-foreground">Community Member</p>
            </div>
          </CardContent>
        </Card>

        {/* Real Blockchain Verification Component */}
        <BlockchainVerificationCard transaction={issue.blockchainTransaction} />


        {issue.location.lat != null && issue.location.lng != null && (
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-lg">Location</CardTitle>
          </CardHeader>
          <CardContent className="h-56 sm:h-64 p-4 pt-0 sm:p-6 sm:pt-0 rounded-lg overflow-hidden">
            <MapComponent lat={issue.location.lat} lng={issue.location.lng} />
          </CardContent>
        </Card>
        )}
      </div>
    </div>
  );
}
